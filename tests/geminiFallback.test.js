import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_FALLBACK_MODEL,
  DEFAULT_PRIMARY_MODEL,
  executeWithModelFallback,
  getConfiguredModels,
} from '../api/geminiClient.js';
import { evaluateWithGemini } from '../api/geminiTutor.js';
import { evaluateUniversalWithGemini } from '../api/geminiUniversalTutor.js';
import { LEARNING_CHECKPOINTS } from '../shared/binarySearchData.js';
import { createInitialRunState, processTutorTurn } from '../shared/tutorEngine.js';

function makeBinarySearchJson(overrides = {}) {
  return JSON.stringify({
    classification: 'incorrect',
    misconception: 'Midpoint index mismatch',
    tutorMessage: 'Check your initial midpoint calculation.',
    neutralClarification: 'Could you clarify your midpoint?',
    hint1: 'Hint 1: Compute mid = floor((0 + 8) / 2) and compare array[4]=23 with 31.',
    hint2: 'Hint 2: With low=5 and high=8, compute the next midpoint.',
    nextStep: 'Practice updating low and high.',
    checkpoints: LEARNING_CHECKPOINTS.map((cp) => ({
      id: cp.id,
      status: cp.id === 'middle_index' ? 'Developing' : 'Not yet demonstrated',
      evidence: 'Attempted midpoint step.',
    })),
    ...overrides,
  });
}

function makeUniversalJson(overrides = {}) {
  return JSON.stringify({
    classification: 'incorrect',
    problemUnderstanding: 'Add 2 and 2.',
    tutorFeedback: 'Good attempt! Try counting two more after 2.',
    hint: 'Start at 2 and count two steps forward.',
    solutionCode: '',
    codeLanguage: 'text',
    whyItWorks: 'Combining 2 and 2 gives 4.',
    nextStep: 'Try 15 + 25.',
    checkpoints: [
      { id: 'concept_1', label: 'Question understanding', status: 'Developing', evidence: 'Parsed 2+2' },
      { id: 'concept_2', label: 'Reasoning', status: 'Not yet demonstrated', evidence: 'Pending' },
      { id: 'concept_3', label: 'Accuracy', status: 'Not yet demonstrated', evidence: 'Pending' },
      { id: 'concept_4', label: 'Clarity', status: 'Not yet demonstrated', evidence: 'Pending' },
    ],
    ...overrides,
  });
}

test('getConfiguredModels defaults to gemini-3.8-flash and gemini-3.5-flash-lite and honors env vars', () => {
  const prevP = process.env.GEMINI_PRIMARY_MODEL;
  const prevF = process.env.GEMINI_FALLBACK_MODEL;
  delete process.env.GEMINI_PRIMARY_MODEL;
  delete process.env.GEMINI_FALLBACK_MODEL;

  try {
    const defaults = getConfiguredModels();
    assert.equal(defaults.primaryModel, DEFAULT_PRIMARY_MODEL);
    assert.equal(defaults.fallbackModel, DEFAULT_FALLBACK_MODEL);

    process.env.GEMINI_PRIMARY_MODEL = 'gemini-3.8-flash';
    process.env.GEMINI_FALLBACK_MODEL = 'gemini-3.5-flash-lite';
    const custom = getConfiguredModels();
    assert.equal(custom.primaryModel, 'gemini-3.8-flash');
    assert.equal(custom.fallbackModel, 'gemini-3.5-flash-lite');
  } finally {
    if (prevP !== undefined) process.env.GEMINI_PRIMARY_MODEL = prevP;
    else delete process.env.GEMINI_PRIMARY_MODEL;
    if (prevF !== undefined) process.env.GEMINI_FALLBACK_MODEL = prevF;
    else delete process.env.GEMINI_FALLBACK_MODEL;
  }
});

test('executeWithModelFallback uses primary model first and skips fallback when primary succeeds', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = 'test-key-not-real';

  try {
    const seenModels = [];
    const res = await executeWithModelFallback({
      systemInstruction: 'System prompt',
      input: 'User prompt',
      schema: { type: 'object' },
      validatePayload: (d) => d,
      requestLabel: 'test-primary',
      createInteraction: async (params) => {
        seenModels.push(params.model);
        return { output_text: '{"ok":true}' };
      },
    });

    assert.deepEqual(seenModels, ['gemini-3.8-flash']);
    assert.equal(res.modelUsed, 'gemini-3.8-flash');
    assert.equal(res.usedFallback, false);
    assert.deepEqual(res.data, { ok: true });
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    else delete process.env.GEMINI_API_KEY;
  }
});

test('Automatic fallback triggers on 404, 429, 503, 500, and timeout errors with identical prompt & schema', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = 'test-key-not-real';

  try {
    const failureCases = [
      Object.assign(new Error('Model not found'), { status: 404 }),
      Object.assign(new Error('Rate limit exceeded'), { status: 429 }),
      Object.assign(new Error('Service unavailable'), { status: 503 }),
      Object.assign(new Error('Internal server error'), { status: 500 }),
      Object.assign(new Error('Request timed out'), { code: 'MODEL_TIMEOUT', statusCode: 504 }),
    ];

    for (const simulatedErr of failureCases) {
      const capturedParams = [];
      const res = await executeWithModelFallback({
        systemInstruction: 'Exact System Prompt',
        input: 'Exact Concept Card Context',
        schema: { type: 'object', properties: { ok: { type: 'boolean' } } },
        validatePayload: (d) => d,
        requestLabel: 'test-fallback',
        createInteraction: async (params) => {
          capturedParams.push(params);
          if (params.model === 'gemini-3.8-flash') {
            throw simulatedErr;
          }
          return { output_text: '{"ok":true}' };
        },
      });

      assert.equal(capturedParams.length, 2);
      assert.equal(capturedParams[0].model, 'gemini-3.8-flash');
      assert.equal(capturedParams[1].model, 'gemini-3.5-flash-lite');
      assert.equal(capturedParams[0].system_instruction, capturedParams[1].system_instruction);
      assert.equal(capturedParams[0].input, capturedParams[1].input);
      assert.deepEqual(capturedParams[0].response_format, capturedParams[1].response_format);
      assert.equal(res.modelUsed, 'gemini-3.5-flash-lite');
      assert.equal(res.usedFallback, true);
    }
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    else delete process.env.GEMINI_API_KEY;
  }
});

test('Binary Search preserves 3-turn/2-hint state when primary fails and fallback handles turn', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = 'test-key-not-real';

  try {
    const s0 = createInitialRunState();
    // Turn 1: primary succeeds
    const t1 = await processTutorTurn({
      state: s0,
      message: 'Maybe mid is 3?',
      evaluateAttempt: (args) =>
        evaluateWithGemini({
          ...args,
          createInteraction: async () => ({ output_text: makeBinarySearchJson() }),
        }),
    });
    assert.equal(t1.state.turnsUsed, 1);
    assert.equal(t1.state.hintsUsed, 1);

    // Turn 2: primary fails with 503 -> fallback handles turn without resetting Turn 1 state
    const t2 = await processTutorTurn({
      state: t1.state,
      message: 'low=5, high=8, mid=6 (38), high=5, mid=5 (31). Index 5, 3 middle checks.',
      evaluateAttempt: (args) =>
        evaluateWithGemini({
          ...args,
          createInteraction: async (params) => {
            if (params.model === 'gemini-3.8-flash') {
              throw Object.assign(new Error('503 Service Unavailable'), { status: 503 });
            }
            return {
              output_text: makeBinarySearchJson({
                classification: 'correct',
                tutorMessage: 'Accurate trace!',
              }),
            };
          },
        }),
    });

    assert.equal(t2.ok, true);
    assert.equal(t2.state.turnsUsed, 2);
    assert.equal(t2.state.hintsUsed, 1);
    assert.equal(t2.state.runEnded, true);
    assert.equal(t2.state.understandingSummary.label, 'Developing');
    assert.equal(t2.state.messages.length, 4);
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    else delete process.env.GEMINI_API_KEY;
  }
});

test('Universal tutor uses identical schema on fallback and dual-failure hides internal secrets', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = 'SECRET_API_KEY_VALUE_DO_NOT_LEAK';

  try {
    // Primary 429 -> fallback returns valid structured JSON
    const okRes = await evaluateUniversalWithGemini({
      mode: 'evaluate_attempt',
      session: {
        topicId: 'addition',
        problemTitle: 'Addition',
        problemStatement: 'What is 2+2?',
        tutorStyle: 'arithmetic_addition',
        attemptsUsed: 0,
        hintsGiven: 1,
        messages: [],
        checkpoints: [{ id: 'concept_1', label: 'Question', status: 'Not yet demonstrated', evidence: '' }],
      },
      learnerMessage: '3',
      createInteraction: async (params) => {
        if (params.model === 'gemini-3.8-flash') {
          throw Object.assign(new Error('Quota exceeded'), { status: 429 });
        }
        return { output_text: makeUniversalJson() };
      },
    });
    assert.equal(okRes.classification, 'incorrect');

    // Both primary and fallback fail -> sanitized user-friendly error (no API key or internal stack)
    await assert.rejects(
      () =>
        executeWithModelFallback({
          systemInstruction: 'sys',
          input: 'in',
          schema: { type: 'object' },
          validatePayload: (d) => d,
          createInteraction: async () => {
            throw new Error('Internal failure mentioning SECRET_API_KEY_VALUE_DO_NOT_LEAK');
          },
        }),
      (err) => {
        assert.equal(err.statusCode, 503);
        assert.ok(!err.message.includes('SECRET_API_KEY_VALUE_DO_NOT_LEAK'));
        assert.match(err.message, /primary and fallback AI models are temporarily unavailable/i);
        return true;
      }
    );
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    else delete process.env.GEMINI_API_KEY;
  }
});

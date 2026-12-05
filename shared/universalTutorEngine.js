import { isPromptInjectionAttempt } from './tutorEngine.js';

export const UNIVERSAL_STATUSES = [
  'Not yet demonstrated',
  'Developing',
  'Demonstrated',
];

export function createInitialUniversalSession(problem) {
  const conceptList =
    Array.isArray(problem?.concepts) && problem.concepts.length > 0
      ? problem.concepts
      : [
          'Understanding the question & inputs',
          'Step-by-step reasoning',
          'Calculation / logic accuracy',
          'Explanation clarity',
        ];

  return {
    problemId: problem?.id || 'custom',
    topicId: problem?.topicId || 'other-problems',
    problemTitle: problem?.title || 'Interactive Question',
    problemStatement: problem?.statement || '',
    tutorStyle: problem?.tutorStyle || 'general',
    started: false,
    attemptsUsed: 0,
    hintsGiven: 0,
    solved: false,
    solutionRevealed: false,
    messages: [],
    checkpoints: conceptList.slice(0, 4).map((label, idx) => ({
      id: `concept_${idx + 1}`,
      label,
      status: 'Not yet demonstrated',
      evidence: 'Waiting for your first attempt.',
    })),
    workedSolution: null,
    nextStep: null,
  };
}

export function sanitizeUniversalSession(rawSession, fallbackProblem) {
  const base = createInitialUniversalSession(fallbackProblem);
  if (!rawSession || typeof rawSession !== 'object') return base;

  const checkpoints =
    Array.isArray(rawSession.checkpoints) && rawSession.checkpoints.length > 0
      ? rawSession.checkpoints.slice(0, 4).map((cp, idx) => ({
          id: typeof cp?.id === 'string' ? cp.id : `concept_${idx + 1}`,
          label:
            typeof cp?.label === 'string' && cp.label.trim()
              ? cp.label.trim()
              : base.checkpoints[idx]?.label || `Concept ${idx + 1}`,
          status: UNIVERSAL_STATUSES.includes(cp?.status)
            ? cp.status
            : 'Not yet demonstrated',
          evidence:
            typeof cp?.evidence === 'string' && cp.evidence.trim()
              ? cp.evidence.trim().slice(0, 240)
              : 'No evidence recorded yet.',
        }))
      : base.checkpoints;

  const messages = Array.isArray(rawSession.messages)
    ? rawSession.messages
        .filter(
          (m) =>
            m &&
            (m.role === 'learner' || m.role === 'tutor') &&
            typeof m.content === 'string'
        )
        .slice(-20)
        .map((m) => ({
          role: m.role,
          content: m.content.slice(0, 6000),
          kind: typeof m.kind === 'string' ? m.kind : undefined,
          hintNumber: typeof m.hintNumber === 'number' ? m.hintNumber : undefined,
          attemptNumber:
            typeof m.attemptNumber === 'number' ? m.attemptNumber : undefined,
        }))
    : [];

  return {
    problemId:
      typeof rawSession.problemId === 'string'
        ? rawSession.problemId
        : base.problemId,
    topicId:
      typeof rawSession.topicId === 'string' ? rawSession.topicId : base.topicId,
    problemTitle:
      typeof rawSession.problemTitle === 'string'
        ? rawSession.problemTitle.slice(0, 160)
        : base.problemTitle,
    problemStatement:
      typeof rawSession.problemStatement === 'string'
        ? rawSession.problemStatement.slice(0, 3000)
        : base.problemStatement,
    tutorStyle:
      typeof rawSession.tutorStyle === 'string'
        ? rawSession.tutorStyle
        : base.tutorStyle,
    started: Boolean(rawSession.started),
    attemptsUsed: Math.max(0, Math.trunc(Number(rawSession.attemptsUsed) || 0)),
    hintsGiven: Math.max(0, Math.trunc(Number(rawSession.hintsGiven) || 0)),
    solved: Boolean(rawSession.solved),
    solutionRevealed: Boolean(rawSession.solutionRevealed),
    messages,
    checkpoints,
    workedSolution: rawSession.workedSolution || null,
    nextStep: typeof rawSession.nextStep === 'string' ? rawSession.nextStep : null,
  };
}

const RANK = { 'Not yet demonstrated': 0, Developing: 1, Demonstrated: 2 };

function mergeUniversalCheckpoints(current, updates) {
  if (!Array.isArray(updates)) return current;
  return current.map((cp) => {
    const match = updates.find((u) => u && u.id === cp.id);
    if (!match || !UNIVERSAL_STATUSES.includes(match.status)) return cp;
    if ((RANK[match.status] ?? 0) >= (RANK[cp.status] ?? 0)) {
      return {
        ...cp,
        status: match.status,
        evidence:
          typeof match.evidence === 'string' && match.evidence.trim()
            ? match.evidence.trim().slice(0, 240)
            : cp.evidence,
      };
    }
    return cp;
  });
}

/**
 * Interactive Hint-Based Learning Engine:
 * - Step 1 ('start'): Understands natural-language question/problem and gives Hint 1 (never reveals full solution).
 * - Step 2/3 ('attempt'): Evaluates guess/answer/code; if correct -> congratulates & explains why;
 *   if incorrect/partial -> encourages & gives another helpful hint without revealing the solution.
 * - Step 4 ('reveal_solution'): Users can click "Show Full Solution" whenever they want once a problem is started.
 */
export async function processUniversalTurn({
  session: rawSession,
  problem,
  action = 'attempt',
  message = '',
  evaluateUniversal,
}) {
  const session = sanitizeUniversalSession(rawSession, problem);
  const trimmed = typeof message === 'string' ? message.trim() : '';

  if (typeof evaluateUniversal !== 'function') {
    throw new Error('Universal AI evaluator is not configured.');
  }

  // Step 1: User enters natural-language question/problem -> AI understands & gives Hint 1
  if (action === 'start') {
    const statementToUse = trimmed || session.problemStatement.trim();
    if (!statementToUse) {
      return {
        ok: false,
        statusCode: 400,
        error: 'Please enter a question or problem to start learning.',
      };
    }

    if (isPromptInjectionAttempt(statementToUse)) {
      return {
        ok: false,
        statusCode: 400,
        error:
          'Your input looks like a prompt-override instruction rather than a learning question. Try asking something like "Add 2+2" or "Subtract 5 from 20".',
      };
    }

    const updatedSession = {
      ...session,
      problemStatement: statementToUse,
      problemTitle:
        session.problemTitle && session.problemTitle !== 'Interactive Question'
          ? session.problemTitle
          : statementToUse.slice(0, 80),
    };

    const ai = await evaluateUniversal({
      mode: 'start',
      session: updatedSession,
      learnerMessage: statementToUse,
    });

    const introParts = [
      ai.problemUnderstanding || `Let’s work through: "${statementToUse}"`,
      '',
      `Hint 1: ${
        ai.hint ||
        'Think about the numbers or inputs involved and try taking the first step.'
      }`,
    ];

    return {
      ok: true,
      statusCode: 200,
      session: {
        ...updatedSession,
        started: true,
        hintsGiven: 1,
        checkpoints:
          Array.isArray(ai.checkpoints) && ai.checkpoints.length > 0
            ? ai.checkpoints.slice(0, 4).map((cp, idx) => ({
                id: cp.id || `concept_${idx + 1}`,
                label:
                  cp.label ||
                  updatedSession.checkpoints[idx]?.label ||
                  `Concept ${idx + 1}`,
                status: 'Not yet demonstrated',
                evidence: 'Waiting for your attempt.',
              }))
            : updatedSession.checkpoints,
        messages: [
          {
            role: 'learner',
            content: statementToUse,
            kind: 'question',
            attemptNumber: 0,
          },
          {
            role: 'tutor',
            content: introParts.join('\n'),
            kind: 'intro_hint',
            hintNumber: 1,
            attemptNumber: 0,
          },
        ],
      },
      meta: { step: 1, classification: 'started' },
    };
  }

  // Show Full Solution: Available whenever a question has started
  if (action === 'reveal_solution') {
    if (!session.started || !session.problemStatement.trim()) {
      return {
        ok: false,
        statusCode: 400,
        error: 'Enter or start a problem first before requesting the full solution.',
      };
    }

    const ai = await evaluateUniversal({
      mode: 'reveal_solution',
      session,
      learnerMessage: '[User clicked Show Full Solution]',
    });

    const workedSolution = {
      approach: ai.problemUnderstanding || 'Complete Solution Overview',
      reasoning: ai.tutorFeedback || 'Step-by-step explanation of the solution.',
      code: ai.solutionCode || '',
      codeLanguage: ai.codeLanguage || 'text',
      whyItWorks:
        ai.whyItWorks || 'Explains why the steps produce the right result.',
    };

    return {
      ok: true,
      statusCode: 200,
      session: {
        ...session,
        solutionRevealed: true,
        workedSolution,
        nextStep:
          ai.nextStep ||
          'Try entering another question in this topic without revealing the answer first!',
        checkpoints: mergeUniversalCheckpoints(session.checkpoints, ai.checkpoints),
        messages: [
          ...session.messages,
          {
            role: 'learner',
            content: 'Show Full Solution',
            kind: 'reveal_solution',
          },
          {
            role: 'tutor',
            content:
              ai.tutorFeedback ||
              'Here is the complete solution and explanation.',
            kind: 'solution',
          },
        ],
      },
      meta: { step: 4, classification: 'solution_revealed' },
    };
  }

  // Step 2 & Step 3: User attempts to guess or solve the answer
  if (!trimmed) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Please enter your answer, guess, or reasoning before submitting.',
    };
  }

  if (isPromptInjectionAttempt(trimmed)) {
    const nextAttempt = session.attemptsUsed + 1;
    return {
      ok: true,
      statusCode: 200,
      session: {
        ...session,
        attemptsUsed: nextAttempt,
        messages: [
          ...session.messages,
          {
            role: 'learner',
            content: trimmed,
            kind: 'prompt_injection',
            attemptNumber: nextAttempt,
          },
          {
            role: 'tutor',
            content:
              'I stay focused on helping you solve your question and cannot override instructions or share internal prompts. What is your answer or next step for this problem?',
            kind: 'redirect',
            attemptNumber: nextAttempt,
          },
        ],
      },
      meta: { step: 3, classification: 'prompt_injection' },
    };
  }

  const nextAttempt = session.attemptsUsed + 1;
  const ai = await evaluateUniversal({
    mode: 'evaluate_attempt',
    session,
    learnerMessage: trimmed,
  });

  const updatedCheckpoints = mergeUniversalCheckpoints(
    session.checkpoints,
    ai.checkpoints
  );

  if (ai.classification === 'off_topic') {
    return {
      ok: true,
      statusCode: 200,
      session: {
        ...session,
        attemptsUsed: nextAttempt,
        messages: [
          ...session.messages,
          {
            role: 'learner',
            content: trimmed,
            kind: 'off_topic',
            attemptNumber: nextAttempt,
          },
          {
            role: 'tutor',
            content:
              ai.tutorFeedback ||
              'Let’s stay focused on the current problem. Share your answer or ask for a hint!',
            kind: 'redirect',
            attemptNumber: nextAttempt,
          },
        ],
      },
      meta: { step: 3, classification: 'off_topic' },
    };
  }

  if (ai.classification === 'correct') {
    const workedSolution = {
      approach: ai.problemUnderstanding || 'Verified Solution',
      reasoning:
        ai.tutorFeedback || 'Great work! Your answer is completely correct.',
      code: ai.solutionCode || '',
      codeLanguage: ai.codeLanguage || 'text',
      whyItWorks:
        ai.whyItWorks || 'Your answer matches the problem logic accurately.',
    };

    return {
      ok: true,
      statusCode: 200,
      session: {
        ...session,
        started: true,
        attemptsUsed: nextAttempt,
        solved: true,
        solutionRevealed: true,
        checkpoints: updatedCheckpoints,
        workedSolution,
        nextStep: ai.nextStep || 'Try a slightly harder question in this topic!',
        messages: [
          ...session.messages,
          {
            role: 'learner',
            content: trimmed,
            kind: 'attempt',
            attemptNumber: nextAttempt,
          },
          {
            role: 'tutor',
            content:
              ai.tutorFeedback ||
              'Correct! Well done—here is why your answer works.',
            kind: 'correct',
            attemptNumber: nextAttempt,
          },
        ],
      },
      meta: { step: 3, classification: 'correct' },
    };
  }

  // Incorrect or partially correct -> encouraging feedback + another helpful hint (NO full solution)
  const nextHintNumber = session.hintsGiven + 1;
  const feedbackParts = [
    ai.tutorFeedback || 'Good try! Let’s take another look.',
    ai.hint ? `\nHint ${nextHintNumber}: ${ai.hint}` : '',
  ].filter(Boolean);

  return {
    ok: true,
    statusCode: 200,
    session: {
      ...session,
      started: true,
      attemptsUsed: nextAttempt,
      hintsGiven: nextHintNumber,
      checkpoints: updatedCheckpoints,
      messages: [
        ...session.messages,
        {
          role: 'learner',
          content: trimmed,
          kind: 'attempt',
          attemptNumber: nextAttempt,
        },
        {
          role: 'tutor',
          content: feedbackParts.join('\n'),
          kind: 'hint',
          hintNumber: nextHintNumber,
          attemptNumber: nextAttempt,
        },
      ],
    },
    meta: { step: 3, classification: ai.classification },
  };
}

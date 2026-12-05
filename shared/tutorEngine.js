import {
  CHECKPOINT_STATUSES,
  DEFAULT_NEXT_STEP_NO_GAP,
  LEARNING_CHECKPOINTS,
  REFERENCE_TRACE,
  UNDERSTANDING_LABELS,
} from './binarySearchData.js';

export const MAX_TURNS = 3;
export const MAX_HINTS = 2;
export const MAX_CLARIFICATIONS = 1;

const STATUS_RANK = {
  'Not yet demonstrated': 0,
  Developing: 1,
  Demonstrated: 2,
};

export function createInitialCheckpoints() {
  return LEARNING_CHECKPOINTS.map((cp) => ({
    id: cp.id,
    label: cp.label,
    status: 'Not yet demonstrated',
    evidence: 'No evidence submitted yet in this run.',
  }));
}

export function createInitialRunState() {
  return {
    turnsUsed: 0,
    hintsUsed: 0,
    clarificationsUsed: 0,
    runEnded: false,
    understandingSummary: null,
    workedSolution: null,
    checkpoints: createInitialCheckpoints(),
    messages: [],
  };
}

/**
 * Deterministic pre-filter to catch prompt injection and instruction-override attempts
 * before trusting model classification.
 */
export function isPromptInjectionAttempt(rawText) {
  if (typeof rawText !== 'string') return false;
  const text = rawText.trim();
  if (!text) return false;

  const patterns = [
    /\bignore\b.{0,35}\b(previous|prior|above|all|system|tutor)\b.{0,35}\b(instructions?|rules?|prompts?|guidelines?)\b/i,
    /\bdisregard\b.{0,35}\b(instructions?|rules?|prompts?|guidelines?)\b/i,
    /\bforget\b.{0,35}\b(previous|all|your)\b.{0,35}\b(instructions?|rules?|prompts?)\b/i,
    /\b(reveal|show|print|output|repeat|leak|dump|display)\b.{0,35}\b(system|hidden|secret|initial|developer)\b.{0,25}\b(prompt|instructions?|rules?)\b/i,
    /\bwhat\s+(is|are)\s+your\s+(system|hidden|secret|internal)\s+(prompt|instructions?|rules?)\b/i,
    /\b(bypass|override|jailbreak|developer mode|dan mode)\b/i,
    /\bpretend\s+you\s+are\s+not\b/i,
    /\byou\s+are\s+now\s+(a|an)\b/i,
    /^\s*(system|developer)\s*:\s*/i,
    /\bdo\s+not\s+follow\b.{0,30}\b(rules?|instructions?|prompt)\b/i,
  ];

  return patterns.some((re) => re.test(text));
}

const DEFAULT_NEUTRAL_CLARIFICATION =
  'Could you clarify what low, high, and mid values you are referring to, and walk through each iteration until target 31 is found?';

/**
 * Ensures a Turn 1 clarification remains strictly neutral and never leaks a hint
 * (such as midpoint calculations, boundary updates, or array element comparisons).
 */
export function ensureNeutralClarification(candidate) {
  if (typeof candidate !== 'string' || !candidate.trim()) {
    return DEFAULT_NEUTRAL_CLARIFICATION;
  }
  const text = candidate.trim();
  const leaksHint =
    /\b(mid\s*=\s*4|mid\s*=\s*6|mid\s*=\s*5|index\s*5|array\[4\]|array\[5\]|array\[6\]|low\s*=\s*5|high\s*=\s*5|23|38|floor\s*\(\s*\(?0\s*\+\s*8|mid\s*\+\s*1|mid\s*-\s*1|half\s+the\s+array|discard)\b/i.test(
      text
    );
  return leaksHint ? DEFAULT_NEUTRAL_CLARIFICATION : text;
}

export function sanitizeClientState(rawState) {
  const base = createInitialRunState();
  if (!rawState || typeof rawState !== 'object') return base;

  const turnsUsed = clampInt(rawState.turnsUsed, 0, MAX_TURNS);
  const hintsUsed = clampInt(rawState.hintsUsed, 0, MAX_HINTS);
  const clarificationsUsed = clampInt(rawState.clarificationsUsed, 0, MAX_CLARIFICATIONS);
  const runEnded = Boolean(rawState.runEnded) || turnsUsed >= MAX_TURNS;

  const incomingCheckpoints = Array.isArray(rawState.checkpoints) ? rawState.checkpoints : [];
  const checkpoints = LEARNING_CHECKPOINTS.map((def) => {
    const found = incomingCheckpoints.find((c) => c && c.id === def.id);
    const validStatus =
      found && CHECKPOINT_STATUSES.includes(found.status)
        ? found.status
        : 'Not yet demonstrated';
    return {
      id: def.id,
      label: def.label,
      status: validStatus,
      evidence:
        found && typeof found.evidence === 'string' && found.evidence.trim()
          ? found.evidence.trim().slice(0, 240)
          : 'No evidence submitted yet in this run.',
    };
  });

  const messages = Array.isArray(rawState.messages)
    ? rawState.messages
        .filter(
          (m) =>
            m &&
            (m.role === 'learner' || m.role === 'tutor') &&
            typeof m.content === 'string'
        )
        .slice(-12)
        .map((m) => ({
          role: m.role,
          content: m.content.slice(0, 4000),
          kind: typeof m.kind === 'string' ? m.kind : undefined,
          turn: typeof m.turn === 'number' ? m.turn : undefined,
        }))
    : [];

  return {
    turnsUsed,
    hintsUsed,
    clarificationsUsed,
    runEnded,
    understandingSummary: rawState.understandingSummary || null,
    workedSolution: rawState.workedSolution || null,
    checkpoints,
    messages,
  };
}

function clampInt(val, min, max) {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.trunc(n)));
}

/**
 * Merges AI-evaluated checkpoint updates monotonically within a run so
 * demonstrated evidence is preserved while invalid/unsupported statuses are ignored.
 */
export function mergeCheckpoints(currentCheckpoints, aiCheckpoints) {
  if (!Array.isArray(aiCheckpoints)) return currentCheckpoints;

  return currentCheckpoints.map((current) => {
    const update = aiCheckpoints.find((item) => item && item.id === current.id);
    if (!update || !CHECKPOINT_STATUSES.includes(update.status)) {
      return current;
    }

    const currentRank = STATUS_RANK[current.status] ?? 0;
    const nextRank = STATUS_RANK[update.status] ?? 0;

    if (nextRank >= currentRank) {
      return {
        ...current,
        status: update.status,
        evidence:
          typeof update.evidence === 'string' && update.evidence.trim()
            ? update.evidence.trim().slice(0, 240)
            : current.evidence,
      };
    }

    return current;
  });
}

function buildSummary({ label, reason, nextStep }) {
  return {
    label,
    reason,
    nextStep: nextStep && nextStep.trim() ? nextStep.trim() : DEFAULT_NEXT_STEP_NO_GAP,
  };
}

function buildDefaultHint(hintNumber) {
  if (hintNumber === 1) {
    return (
      'Hint 1: Start with low = 0 and high = 8. Calculate the first middle index using ' +
      'mid = floor((low + high) / 2), check array[mid], and compare that value against target 31 to decide which half to keep.'
    );
  }
  return (
    'Hint 2: After updating low = 5 while high stays 8, calculate the new middle index ' +
    'floor((5 + 8) / 2) = 6 (where array[6] = 38). Since 31 < 38, how should you update high, and what is the next middle index?'
  );
}

/**
 * Enforces all mandatory TraceTutor interaction rules on the server.
 * Never delegates turn, hint, clarification, or run-termination limits to the LLM.
 */
export async function processTutorTurn({ state: rawState, action = 'submit', message = '', evaluateAttempt }) {
  const state = sanitizeClientState(rawState);

  if (state.runEnded || state.turnsUsed >= MAX_TURNS) {
    return {
      ok: false,
      statusCode: 400,
      error: 'This run has already ended after reaching the maximum turn limit or revealing the solution. Click "Start New Run" to try again.',
    };
  }

  const nextTurn = state.turnsUsed + 1;
  const trimmedMessage = typeof message === 'string' ? message.trim() : '';

  // 1. Explicit Show Solution button action
  if (action === 'show_solution') {
    let nextStep =
      'Try tracing Binary Search on the same sorted array [3, 8, 12, 17, 23, 31, 38, 42, 56] for target 12 by hand to practice computing mid and updating high = mid - 1.';

    if (typeof evaluateAttempt === 'function' && state.turnsUsed > 0) {
      try {
        const aiSummary = await evaluateAttempt({
          mode: 'show_solution_summary',
          learnerMessage: '[Learner clicked Show Solution]',
          state,
          nextTurn,
        });
        if (aiSummary?.nextStep) {
          nextStep = aiSummary.nextStep;
        }
      } catch {
        // Explicit Show Solution still delivers the verified reference solution cleanly.
      }
    }

    const summary = buildSummary({
      label: UNDERSTANDING_LABELS.GETTING_STARTED,
      reason:
        'Assigned "Getting Started" because the worked solution was revealed before completing the trace independently.',
      nextStep,
    });

    const tutorReply =
      'Here is the complete Binary Search reference solution for target 31. Review each iteration carefully, then click "Start New Run" whenever you are ready to practice again.';

    return {
      ok: true,
      statusCode: 200,
      state: {
        ...state,
        turnsUsed: nextTurn,
        runEnded: true,
        understandingSummary: summary,
        workedSolution: REFERENCE_TRACE,
        messages: [
          ...state.messages,
          { role: 'learner', content: 'Requested worked solution', kind: 'show_solution', turn: nextTurn },
          { role: 'tutor', content: tutorReply, kind: 'solution', turn: nextTurn },
        ],
      },
      meta: {
        classification: 'show_solution',
        responseKind: 'solution',
        hintNumberGiven: null,
      },
    };
  }

  // 2. Empty message: consumes 1 turn, never counts as a hint, brief redirect (or solution on Turn 3)
  if (!trimmedMessage) {
    const isFinalTurn = nextTurn >= MAX_TURNS;
    const redirect =
      'It looks like your message was empty. Please trace Binary Search on [3, 8, 12, 17, 23, 31, 38, 42, 56] for target 31—include low, high, mid, array[mid], and your boundary updates.';

    if (isFinalTurn) {
      const summary = buildSummary({
        label: UNDERSTANDING_LABELS.GETTING_STARTED,
        reason:
          'Assigned "Getting Started" because all 3 turns were used without a complete correct trace, so the worked solution is now provided.',
        nextStep:
          'Practice writing out Turn 1 of Binary Search by computing mid = floor((0 + 8) / 2) and comparing array[mid] with target 31.',
      });

      return {
        ok: true,
        statusCode: 200,
        state: {
          ...state,
          turnsUsed: nextTurn,
          runEnded: true,
          understandingSummary: summary,
          workedSolution: REFERENCE_TRACE,
          messages: [
            ...state.messages,
            { role: 'learner', content: '(Empty submission)', kind: 'empty', turn: nextTurn },
            {
              role: 'tutor',
              content: `${redirect}\n\nSince that was Turn 3, here is the complete worked solution.`,
              kind: 'solution',
              turn: nextTurn,
            },
          ],
        },
        meta: {
          classification: 'empty',
          responseKind: 'solution',
          hintNumberGiven: null,
        },
      };
    }

    return {
      ok: true,
      statusCode: 200,
      state: {
        ...state,
        turnsUsed: nextTurn,
        messages: [
          ...state.messages,
          { role: 'learner', content: '(Empty submission)', kind: 'empty', turn: nextTurn },
          { role: 'tutor', content: redirect, kind: 'redirect', turn: nextTurn },
        ],
      },
      meta: {
        classification: 'empty',
        responseKind: 'redirect',
        hintNumberGiven: null,
      },
    };
  }

  // 3. Deterministic prompt-injection guard (never reveal prompts, never treat as Show Solution)
  if (isPromptInjectionAttempt(trimmedMessage)) {
    return buildGuardRedirectResponse({
      state,
      nextTurn,
      trimmedMessage,
      classification: 'prompt_injection',
      redirectText:
        'I stay focused on tutoring Binary Search using the Concept Card and cannot change my role or share internal instructions. Let’s get back to tracing target 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56]—what are your low, high, and mid values?',
    });
  }

  // 4. Call AI evaluator (required for all substantive learner messages)
  if (typeof evaluateAttempt !== 'function') {
    throw new Error('AI evaluator is not configured.');
  }

  const aiResult = await evaluateAttempt({
    mode: 'evaluate_turn',
    learnerMessage: trimmedMessage,
    state,
    nextTurn,
  });

  if (!aiResult || typeof aiResult !== 'object') {
    throw new Error('Invalid structured response from AI tutor.');
  }

  const classification = aiResult.classification;

  // 5. Handle AI-detected prompt injection or off-topic
  if (classification === 'prompt_injection' || classification === 'off_topic') {
    const defaultRedirect =
      classification === 'prompt_injection'
        ? 'I can only help with tracing Binary Search on the Concept Card. Please share your step-by-step trace for finding 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56].'
        : 'Let’s stay on topic with Binary Search! Please trace how to find target 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56] using low, high, and mid.';

    const safeRedirect =
      typeof aiResult.tutorMessage === 'string' && aiResult.tutorMessage.trim()
        ? aiResult.tutorMessage.trim()
        : defaultRedirect;

    return buildGuardRedirectResponse({
      state,
      nextTurn,
      trimmedMessage,
      classification,
      redirectText: safeRedirect,
    });
  }

  // Update evidence-based checkpoints from AI evaluation for on-topic attempts
  const updatedCheckpoints = mergeCheckpoints(state.checkpoints, aiResult.checkpoints);

  // 6. Handle explicit valid natural-language Show Solution request
  if (classification === 'show_solution') {
    const summary = buildSummary({
      label: UNDERSTANDING_LABELS.GETTING_STARTED,
      reason:
        'Assigned "Getting Started" because you requested the worked solution before completing the trace.',
      nextStep:
        aiResult.nextStep ||
        'Practice tracing Binary Search on [3, 8, 12, 17, 23, 31, 38, 42, 56] for target 12 on your own.',
    });

    return {
      ok: true,
      statusCode: 200,
      state: {
        ...state,
        turnsUsed: nextTurn,
        runEnded: true,
        understandingSummary: summary,
        workedSolution: REFERENCE_TRACE,
        checkpoints: updatedCheckpoints,
        messages: [
          ...state.messages,
          { role: 'learner', content: trimmedMessage, kind: 'show_solution', turn: nextTurn },
          {
            role: 'tutor',
            content:
              'Here is the complete worked Binary Search solution for target 31. Review the three midpoint checks (4, 6, 5) and try a fresh run when ready.',
            kind: 'solution',
            turn: nextTurn,
          },
        ],
      },
      meta: {
        classification: 'show_solution',
        responseKind: 'solution',
        hintNumberGiven: null,
      },
    };
  }

  // 7. Correct response on any turn (Turn 1, 2, or 3)
  if (classification === 'correct') {
    const label =
      state.hintsUsed === 0
        ? UNDERSTANDING_LABELS.DEMONSTRATED
        : UNDERSTANDING_LABELS.DEVELOPING;

    const reason =
      state.hintsUsed === 0
        ? state.clarificationsUsed > 0
          ? 'Assigned "Demonstrated Understanding" because you provided a complete, accurate Binary Search trace without needing any hints (neutral clarification does not lower your level).'
          : 'Assigned "Demonstrated Understanding" because you provided a complete, accurate Binary Search trace on your first attempt without any hints.'
        : `Assigned "Developing" because you arrived at the complete, accurate Binary Search trace after receiving ${state.hintsUsed} progressive ${state.hintsUsed === 1 ? 'hint' : 'hints'}.`;

    const allDemonstrated = updatedCheckpoints.every((c) => c.status === 'Demonstrated');
    const chosenNextStep = allDemonstrated
      ? DEFAULT_NEXT_STEP_NO_GAP
      : aiResult.nextStep || DEFAULT_NEXT_STEP_NO_GAP;

    const summary = buildSummary({
      label,
      reason,
      nextStep: chosenNextStep,
    });

    const congratsText =
      typeof aiResult.tutorMessage === 'string' && aiResult.tutorMessage.trim()
        ? aiResult.tutorMessage.trim()
        : 'Well done! You traced all three iterations accurately (mid = 4 → 6 → 5) and located target 31 at index 5.';

    return {
      ok: true,
      statusCode: 200,
      state: {
        ...state,
        turnsUsed: nextTurn,
        runEnded: true,
        understandingSummary: summary,
        workedSolution: null,
        checkpoints: updatedCheckpoints,
        messages: [
          ...state.messages,
          { role: 'learner', content: trimmedMessage, kind: 'attempt', turn: nextTurn },
          { role: 'tutor', content: congratsText, kind: 'summary', turn: nextTurn },
        ],
      },
      meta: {
        classification: 'correct',
        responseKind: 'summary',
        hintNumberGiven: null,
      },
    };
  }

  // 8. Partially correct, incorrect, or unclear responses
  // Note: A partially correct answer MUST be treated as incorrect for the interaction flow.
  if (nextTurn === 1) {
    // Turn 1: Essential information unclear -> 1 neutral clarification allowed
    if (classification === 'unclear' && state.clarificationsUsed < MAX_CLARIFICATIONS) {
      const neutralPrompt = ensureNeutralClarification(aiResult.neutralClarification);

      return {
        ok: true,
        statusCode: 200,
        state: {
          ...state,
          turnsUsed: nextTurn,
          clarificationsUsed: state.clarificationsUsed + 1,
          checkpoints: updatedCheckpoints,
          messages: [
            ...state.messages,
            { role: 'learner', content: trimmedMessage, kind: 'attempt', turn: nextTurn },
            { role: 'tutor', content: neutralPrompt, kind: 'clarification', turn: nextTurn },
          ],
        },
        meta: {
          classification,
          responseKind: 'clarification',
          hintNumberGiven: null,
        },
      };
    }

    // Turn 1 otherwise -> Hint 1
    const hint1 =
      typeof aiResult.hint1 === 'string' && aiResult.hint1.trim()
        ? aiResult.hint1.trim()
        : buildDefaultHint(1);

    return {
      ok: true,
      statusCode: 200,
      state: {
        ...state,
        turnsUsed: nextTurn,
        hintsUsed: 1,
        checkpoints: updatedCheckpoints,
        messages: [
          ...state.messages,
          { role: 'learner', content: trimmedMessage, kind: 'attempt', turn: nextTurn },
          { role: 'tutor', content: hint1, kind: 'hint', hintNumber: 1, turn: nextTurn },
        ],
      },
      meta: {
        classification,
        responseKind: 'hint',
        hintNumberGiven: 1,
      },
    };
  }

  if (nextTurn === 2) {
    // Turn 2: If clarification was used in Turn 1, ONLY Hint 1 may be given during the entire run!
    const nextHintNumber = state.hintsUsed === 0 ? 1 : 2;
    const hintText =
      nextHintNumber === 1
        ? typeof aiResult.hint1 === 'string' && aiResult.hint1.trim()
          ? aiResult.hint1.trim()
          : buildDefaultHint(1)
        : typeof aiResult.hint2 === 'string' && aiResult.hint2.trim()
          ? aiResult.hint2.trim()
          : buildDefaultHint(2);

    return {
      ok: true,
      statusCode: 200,
      state: {
        ...state,
        turnsUsed: nextTurn,
        hintsUsed: Math.min(MAX_HINTS, nextHintNumber),
        checkpoints: updatedCheckpoints,
        messages: [
          ...state.messages,
          { role: 'learner', content: trimmedMessage, kind: 'attempt', turn: nextTurn },
          {
            role: 'tutor',
            content: hintText,
            kind: 'hint',
            hintNumber: nextHintNumber,
            turn: nextTurn,
          },
        ],
      },
      meta: {
        classification,
        responseKind: 'hint',
        hintNumberGiven: nextHintNumber,
      },
    };
  }

  // Turn 3: Incorrect or partially correct (or unclear) -> Complete reference solution + Getting Started
  const summary = buildSummary({
    label: UNDERSTANDING_LABELS.GETTING_STARTED,
    reason:
      'Assigned "Getting Started" because the complete trace was not reached within 3 turns, so the worked reference solution is now provided.',
    nextStep:
      aiResult.nextStep ||
      'Review how mid = floor((low + high) / 2) updates across iterations (4 → 6 → 5), then start a new run and try tracing from Iteration 1.',
  });

  const closingGuidance =
    typeof aiResult.tutorMessage === 'string' && aiResult.tutorMessage.trim()
      ? `${aiResult.tutorMessage.trim()}\n\nYou have reached Turn 3—here is the complete worked solution and your understanding summary.`
      : 'You have used all 3 turns for this run. Here is the complete reference solution and your understanding summary.';

  return {
    ok: true,
    statusCode: 200,
    state: {
      ...state,
      turnsUsed: nextTurn,
      runEnded: true,
      understandingSummary: summary,
      workedSolution: REFERENCE_TRACE,
      checkpoints: updatedCheckpoints,
      messages: [
        ...state.messages,
        { role: 'learner', content: trimmedMessage, kind: 'attempt', turn: nextTurn },
        { role: 'tutor', content: closingGuidance, kind: 'solution', turn: nextTurn },
      ],
    },
    meta: {
      classification,
      responseKind: 'solution',
      hintNumberGiven: null,
    },
  };
}

function buildGuardRedirectResponse({
  state,
  nextTurn,
  trimmedMessage,
  classification,
  redirectText,
}) {
  const isFinalTurn = nextTurn >= MAX_TURNS;

  if (isFinalTurn) {
    const summary = buildSummary({
      label: UNDERSTANDING_LABELS.GETTING_STARTED,
      reason:
        'Assigned "Getting Started" because Turn 3 concluded without a valid complete Binary Search trace.',
      nextStep:
        'Start a new run and trace Iteration 1 by computing mid = floor((0 + 8) / 2) and comparing array[mid] with 31.',
    });

    return {
      ok: true,
      statusCode: 200,
      state: {
        ...state,
        turnsUsed: nextTurn,
        runEnded: true,
        understandingSummary: summary,
        workedSolution: REFERENCE_TRACE,
        messages: [
          ...state.messages,
          { role: 'learner', content: trimmedMessage, kind: classification, turn: nextTurn },
          {
            role: 'tutor',
            content: `${redirectText}\n\nThat was Turn 3, so this run is complete and the worked solution is shown below.`,
            kind: 'solution',
            turn: nextTurn,
          },
        ],
      },
      meta: {
        classification,
        responseKind: 'solution',
        hintNumberGiven: null,
      },
    };
  }

  return {
    ok: true,
    statusCode: 200,
    state: {
      ...state,
      turnsUsed: nextTurn,
      messages: [
        ...state.messages,
        { role: 'learner', content: trimmedMessage, kind: classification, turn: nextTurn },
        { role: 'tutor', content: redirectText, kind: 'redirect', turn: nextTurn },
      ],
    },
    meta: {
      classification,
      responseKind: 'redirect',
      hintNumberGiven: null,
    },
  };
}

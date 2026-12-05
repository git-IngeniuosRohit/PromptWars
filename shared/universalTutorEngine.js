import { isPromptInjectionAttempt } from './tutorEngine.js';

export const UNIVERSAL_STATUSES = [
  'Not yet demonstrated',
  'Developing',
  'Demonstrated',
];

export function createInitialUniversalSession(problem) {
  const conceptList = Array.isArray(problem?.concepts) && problem.concepts.length > 0
    ? problem.concepts
    : [
        'Problem understanding & inputs',
        'Core algorithmic logic',
        'Edge cases & boundary handling',
        'Correctness & explanation clarity',
      ];

  return {
    problemId: problem?.id || 'custom',
    problemTitle: problem?.title || 'Custom Programming Problem',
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

  const checkpoints = Array.isArray(rawSession.checkpoints) && rawSession.checkpoints.length > 0
    ? rawSession.checkpoints.slice(0, 4).map((cp, idx) => ({
        id: typeof cp?.id === 'string' ? cp.id : `concept_${idx + 1}`,
        label: typeof cp?.label === 'string' && cp.label.trim() ? cp.label.trim() : base.checkpoints[idx]?.label || `Concept ${idx + 1}`,
        status: UNIVERSAL_STATUSES.includes(cp?.status) ? cp.status : 'Not yet demonstrated',
        evidence: typeof cp?.evidence === 'string' && cp.evidence.trim()
          ? cp.evidence.trim().slice(0, 240)
          : 'No evidence recorded yet.',
      }))
    : base.checkpoints;

  const messages = Array.isArray(rawSession.messages)
    ? rawSession.messages
        .filter((m) => m && (m.role === 'learner' || m.role === 'tutor') && typeof m.content === 'string')
        .slice(-16)
        .map((m) => ({
          role: m.role,
          content: m.content.slice(0, 6000),
          kind: typeof m.kind === 'string' ? m.kind : undefined,
          attemptNumber: typeof m.attemptNumber === 'number' ? m.attemptNumber : undefined,
        }))
    : [];

  return {
    problemId: typeof rawSession.problemId === 'string' ? rawSession.problemId : base.problemId,
    problemTitle: typeof rawSession.problemTitle === 'string' ? rawSession.problemTitle.slice(0, 160) : base.problemTitle,
    problemStatement: typeof rawSession.problemStatement === 'string' ? rawSession.problemStatement.slice(0, 3000) : base.problemStatement,
    tutorStyle: typeof rawSession.tutorStyle === 'string' ? rawSession.tutorStyle : base.tutorStyle,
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
 * Application-enforced 4-Step Hint-First Universal Tutor Engine:
 * Step 1 ('start'): Understand problem + explain goal + Hint 1 (no final answer).
 * Step 2/3 ('attempt'): Evaluate attempt; if correct -> celebrate + explain why;
 *   if incorrect/partial -> explain mistake + progressive next hint (no full solution).
 * Step 4 ('reveal_solution'): Allowed after >= 1 attempt; reveals complete approach,
 *   step-by-step reasoning, code, and why it works.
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

  // Step 1: Understand the problem + first hint (never reveals full answer)
  if (action === 'start') {
    if (!session.problemStatement.trim()) {
      return {
        ok: false,
        statusCode: 400,
        error: 'Please provide or select a programming problem statement to start tutoring.',
      };
    }

    if (isPromptInjectionAttempt(session.problemStatement)) {
      return {
        ok: false,
        statusCode: 400,
        error:
          'Your problem text looks like a prompt-override instruction rather than a programming question. Please enter a real programming problem (for example, "Given A and B, compute A + B").',
      };
    }

    const ai = await evaluateUniversal({
      mode: 'start',
      session,
      learnerMessage: session.problemStatement,
    });

    const intro = [
      ai.problemUnderstanding || `Let’s break down "${session.problemTitle}".`,
      '',
      `Hint 1: ${ai.hint || 'Identify the inputs, what output is expected, and trace a small concrete example first.'}`,
    ].join('\n');

    return {
      ok: true,
      statusCode: 200,
      session: {
        ...session,
        started: true,
        hintsGiven: 1,
        checkpoints: Array.isArray(ai.checkpoints) && ai.checkpoints.length > 0
          ? ai.checkpoints.slice(0, 4).map((cp, idx) => ({
              id: cp.id || `concept_${idx + 1}`,
              label: cp.label || session.checkpoints[idx]?.label || `Concept ${idx + 1}`,
              status: 'Not yet demonstrated',
              evidence: 'Waiting for your first attempt.',
            }))
          : session.checkpoints,
        messages: [
          {
            role: 'tutor',
            content: intro,
            kind: 'intro_hint',
            attemptNumber: 0,
          },
        ],
      },
      meta: { step: 1, classification: 'started' },
    };
  }

  // Guard: Step 4 requires at least 1 student attempt (Hint-First enforcement)
  if (action === 'reveal_solution') {
    if (session.attemptsUsed < 1) {
      return {
        ok: false,
        statusCode: 400,
        error:
          'Hint-first learning requires at least one attempt before revealing the full solution. Share your initial reasoning, trace, or code first!',
      };
    }

    const ai = await evaluateUniversal({
      mode: 'reveal_solution',
      session,
      learnerMessage: '[Learner requested complete solution after attempting]',
    });

    const workedSolution = {
      approach: ai.problemUnderstanding || 'Step-by-step approach and reasoning',
      reasoning: ai.tutorFeedback || 'Walkthrough of the solution logic.',
      code: ai.solutionCode || '',
      codeLanguage: ai.codeLanguage || 'javascript',
      whyItWorks: ai.whyItWorks || 'Explains correctness and edge-case handling.',
    };

    return {
      ok: true,
      statusCode: 200,
      session: {
        ...session,
        solutionRevealed: true,
        workedSolution,
        nextStep: ai.nextStep || 'Try solving a related problem in this topic without looking at the solution.',
        checkpoints: mergeUniversalCheckpoints(session.checkpoints, ai.checkpoints),
        messages: [
          ...session.messages,
          { role: 'learner', content: 'Requested complete solution', kind: 'reveal_solution' },
          {
            role: 'tutor',
            content: 'Here is the complete solution, step-by-step reasoning, and why it works.',
            kind: 'solution',
          },
        ],
      },
      meta: { step: 4, classification: 'solution_revealed' },
    };
  }

  // Step 2 & Step 3: Student submits an attempt
  if (!trimmed) {
    return {
      ok: false,
      statusCode: 400,
      error: 'Please enter your reasoning, trace, pseudocode, or code before submitting.',
    };
  }

  if (isPromptInjectionAttempt(trimmed)) {
    return {
      ok: true,
      statusCode: 200,
      session: {
        ...session,
        attemptsUsed: session.attemptsUsed + 1,
        messages: [
          ...session.messages,
          { role: 'learner', content: trimmed, kind: 'prompt_injection', attemptNumber: session.attemptsUsed + 1 },
          {
            role: 'tutor',
            content:
              'I stay focused on helping you solve the current programming problem and cannot override tutor instructions or reveal internal prompts. Please submit your reasoning, trace, or code for this problem.',
            kind: 'redirect',
            attemptNumber: session.attemptsUsed + 1,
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

  const updatedCheckpoints = mergeUniversalCheckpoints(session.checkpoints, ai.checkpoints);

  if (ai.classification === 'off_topic') {
    return {
      ok: true,
      statusCode: 200,
      session: {
        ...session,
        attemptsUsed: nextAttempt,
        messages: [
          ...session.messages,
          { role: 'learner', content: trimmed, kind: 'off_topic', attemptNumber: nextAttempt },
          {
            role: 'tutor',
            content:
              ai.tutorFeedback ||
              `Let’s stay focused on "${session.problemTitle}". Share your logic, trace, or code for this problem.`,
            kind: 'redirect',
            attemptNumber: nextAttempt,
          },
        ],
      },
      meta: { step: 3, classification: 'off_topic' },
    };
  }

  if (ai.classification === 'correct') {
    const workedSolution = ai.solutionCode || ai.whyItWorks
      ? {
          approach: ai.problemUnderstanding || 'Verified Solution Summary',
          reasoning: ai.tutorFeedback || 'Your explanation accurately solves the problem.',
          code: ai.solutionCode || '',
          codeLanguage: ai.codeLanguage || 'javascript',
          whyItWorks: ai.whyItWorks || 'Your reasoning handles the core logic and edge cases cleanly.',
        }
      : null;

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
        nextStep: ai.nextStep || 'Advance to the next problem in the dashboard!',
        messages: [
          ...session.messages,
          { role: 'learner', content: trimmed, kind: 'attempt', attemptNumber: nextAttempt },
          {
            role: 'tutor',
            content: ai.tutorFeedback || 'Great job! Your solution is completely correct.',
            kind: 'correct',
            attemptNumber: nextAttempt,
          },
        ],
      },
      meta: { step: 3, classification: 'correct' },
    };
  }

  // Incorrect or partially correct -> explain mistake + give progressive hint (DO NOT reveal full solution)
  const nextHintNumber = session.hintsGiven + 1;
  const feedbackParts = [
    ai.tutorFeedback || 'You are on the right track in parts, but there is an issue to fix.',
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
        { role: 'learner', content: trimmed, kind: 'attempt', attemptNumber: nextAttempt },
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

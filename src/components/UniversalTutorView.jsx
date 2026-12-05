import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Code2,
  Compass,
  Eye,
  Lightbulb,
  Lock,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Terminal,
  User,
} from 'lucide-react';
import { getProblemsByTopic, getTopicById } from '../../shared/curriculumData.js';
import { createInitialUniversalSession } from '../../shared/universalTutorEngine.js';
import { LearningTracePanel } from './LearningTracePanel.jsx';

const SAMPLE_CUSTOM_PROBLEMS = [
  {
    title: 'A + B Sum',
    statement: 'Given two integers A and B, read them and print their sum A + B.',
  },
  {
    title: 'Count Even Numbers in Array',
    statement: 'Given an array of integers, count how many elements are even.',
  },
  {
    title: 'Recursive Sum of Digits',
    statement: 'Write a recursive function to compute the sum of digits of a non-negative integer N.',
  },
];

export function UniversalTutorView({
  topicId,
  initialProblem,
  completedIds,
  onMarkCompleted,
}) {
  const isCustomMode = topicId === 'custom';
  const topic = !isCustomMode ? getTopicById(topicId) : null;
  const topicProblems = !isCustomMode ? getProblemsByTopic(topicId) : [];

  const [selectedProblem, setSelectedProblem] = useState(() => {
    if (isCustomMode) return null;
    if (initialProblem && initialProblem.topicId === topicId) return initialProblem;
    return topicProblems[0] || null;
  });

  // Custom problem form fields
  const [customTitle, setCustomTitle] = useState('A + B Sum');
  const [customStatement, setCustomStatement] = useState(
    'Given two integers A and B, compute and print their sum (A + B).'
  );

  const [session, setSession] = useState(() =>
    createInitialUniversalSession(
      isCustomMode
        ? { id: 'custom', title: customTitle, statement: customStatement, tutorStyle: 'general' }
        : selectedProblem
    )
  );
  const [attemptInput, setAttemptInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null);
  const autoStartKeyRef = useRef('');
  const activeRequestIdRef = useRef(0);
  const bottomRef = useRef(null);

  // Sync when switching topics or picking a problem from Dashboard
  useEffect(() => {
    if (isCustomMode) {
      setSelectedProblem(null);
      setSession(
        createInitialUniversalSession({
          id: 'custom',
          title: customTitle || 'Custom Programming Problem',
          statement: customStatement,
          tutorStyle: 'general',
        })
      );
      setAttemptInput('');
      setErrorInfo(null);
      autoStartKeyRef.current = '';
      return;
    }

    const nextProb =
      initialProblem && initialProblem.topicId === topicId
        ? initialProblem
        : topicProblems[0] || null;
    setSelectedProblem(nextProb);
    setAttemptInput('');
    setErrorInfo(null);
    if (nextProb) {
      const key = `${topicId}:${nextProb.id}`;
      if (autoStartKeyRef.current === key) return;
      autoStartKeyRef.current = key;
      const fresh = createInitialUniversalSession(nextProb);
      setSession(fresh);
      startProblemSession(nextProb, fresh);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId, initialProblem?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [session.messages.length, session.solutionRevealed, errorInfo]);

  const callUniversalApi = async ({ action, message, problemObj, currentSession }) => {
    const reqId = ++activeRequestIdRef.current;
    setIsLoading(true);
    setErrorInfo(null);

    try {
      const res = await fetch('/api/universal-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          message,
          problemId: problemObj?.id !== 'custom' ? problemObj?.id : undefined,
          problem: problemObj,
          session: currentSession,
        }),
      });

      const payload = await res.json().catch(() => null);
      if (reqId !== activeRequestIdRef.current) return;

      if (!res.ok || !payload?.ok) {
        setErrorInfo({
          isAiFailure: Boolean(payload?.isAiFailure),
          message:
            payload?.error ||
            `Server returned status ${res.status}. Please try again.`,
        });
        return;
      }

      setSession(payload.session);
      if (action === 'attempt') {
        setAttemptInput('');
      }
      if (payload.session.solved && problemObj?.id && problemObj.id !== 'custom') {
        onMarkCompleted(problemObj.id);
      }
    } catch {
      if (reqId !== activeRequestIdRef.current) return;
      setErrorInfo({
        isAiFailure: true,
        message: 'Unable to reach Universal Tutor API. Verify the server is running.',
      });
    } finally {
      if (reqId === activeRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  };

  const startProblemSession = (problemObj, freshSession) => {
    callUniversalApi({
      action: 'start',
      message: problemObj.statement,
      problemObj,
      currentSession: freshSession,
    });
  };

  const handleSelectProblemInTopic = (prob) => {
    setSelectedProblem(prob);
    setAttemptInput('');
    setErrorInfo(null);
    const fresh = createInitialUniversalSession(prob);
    setSession(fresh);
    startProblemSession(prob, fresh);
  };

  const handleLaunchCustom = (e) => {
    e?.preventDefault();
    const probObj = {
      id: 'custom',
      title: customTitle.trim() || 'Custom Programming Problem',
      statement: customStatement.trim(),
      tutorStyle: 'general',
    };
    const fresh = createInitialUniversalSession(probObj);
    setSession(fresh);
    setAttemptInput('');
    startProblemSession(probObj, fresh);
  };

  const activeProblemObj = isCustomMode
    ? {
        id: 'custom',
        title: session.problemTitle || customTitle,
        statement: session.problemStatement || customStatement,
        tutorStyle: 'general',
      }
    : selectedProblem;

  const handleSubmitAttempt = () => {
    if (!session.started && isCustomMode) {
      handleLaunchCustom();
      return;
    }
    callUniversalApi({
      action: 'attempt',
      message: attemptInput,
      problemObj: activeProblemObj,
      currentSession: session,
    });
  };

  const handleRevealSolution = () => {
    callUniversalApi({
      action: 'reveal_solution',
      message: '',
      problemObj: activeProblemObj,
      currentSession: session,
    });
  };

  const handleResetSession = () => {
    if (!activeProblemObj) return;
    const fresh = createInitialUniversalSession(activeProblemObj);
    setSession(fresh);
    setAttemptInput('');
    setErrorInfo(null);
    startProblemSession(activeProblemObj, fresh);
  };

  const currentStep = session.solutionRevealed || session.solved
    ? 4
    : session.attemptsUsed > 0
      ? 3
      : session.started
        ? 2
        : 1;

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {/* Topic Header & Problem Picker Strip */}
      {!isCustomMode && topic ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-emerald-400">
                {topic.commandTag}
              </span>
              <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                {topic.name}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {topic.description}
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {topicProblems.length} Problems
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {topicProblems.map((prob, index) => {
              const isSelected = selectedProblem?.id === prob.id;
              const isDone = completedIds.includes(prob.id);
              return (
                <button
                  key={prob.id}
                  type="button"
                  onClick={() => handleSelectProblemInTopic(prob)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs dark:border-emerald-500 dark:bg-emerald-600'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="font-mono opacity-75">{index + 1}.</span>
                  <span>{prob.title}</span>
                  {isDone && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />}
                </button>
              );
            })}
          </div>
        </section>
      ) : (
        /* Custom Problem Input Card */
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Terminal className="h-5 w-5 text-indigo-600 dark:text-emerald-400" />
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Universal Custom Problem Tutor
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Enter any programming problem (math, loops, strings, recursion, DSA) for hint-first tutoring.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_CUSTOM_PROBLEMS.map((sample) => (
                <button
                  key={sample.title}
                  type="button"
                  onClick={() => {
                    setCustomTitle(sample.title);
                    setCustomStatement(sample.statement);
                  }}
                  className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  {sample.title}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleLaunchCustom} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Problem Title
              </label>
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g., A + B Sum"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div className="sm:col-span-8">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Problem Statement
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customStatement}
                  onChange={(e) => setCustomStatement(e.target.value)}
                  placeholder="Describe the programming problem..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                <button
                  type="submit"
                  disabled={isLoading || !customStatement.trim()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Start Tutor
                </button>
              </div>
            </div>
          </form>
        </section>
      )}

      {/* Two-Column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Problem Details + Dynamic Checkpoints */}
        <div className="space-y-6 lg:col-span-5">
          {activeProblemObj && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-emerald-400">
                  Problem Card
                </span>
                {activeProblemObj.difficulty && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {activeProblemObj.difficulty}
                  </span>
                )}
              </div>

              <h3 className="mt-1.5 text-base font-bold text-slate-900 dark:text-white">
                {activeProblemObj.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {activeProblemObj.statement}
              </p>

              {Array.isArray(activeProblemObj.examples) && activeProblemObj.examples.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Examples
                  </p>
                  {activeProblemObj.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-900/70"
                    >
                      <div className="text-slate-700 dark:text-slate-300">
                        <span className="font-semibold text-slate-500">Input:</span> {ex.input}
                      </div>
                      <div className="mt-1 text-emerald-700 dark:text-emerald-400">
                        <span className="font-semibold text-slate-500 dark:text-slate-400">
                          Output:
                        </span>{' '}
                        {ex.output}
                      </div>
                      {ex.explanation && (
                        <p className="mt-1 font-sans text-slate-600 dark:text-slate-400">
                          {ex.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {Array.isArray(activeProblemObj.constraints) &&
                activeProblemObj.constraints.length > 0 && (
                  <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Constraints & Notes
                    </p>
                    <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {activeProblemObj.constraints.map((c) => (
                        <li key={c} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400 dark:bg-emerald-400" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
            </section>
          )}

          <LearningTracePanel
            checkpoints={session.checkpoints}
            title="Concept Understanding"
            subtitle="Adaptive Evidence Trace"
          />
        </div>

        {/* Right Column: Hint-First Conversation & Step-4 Worked Solution */}
        <div className="space-y-6 lg:col-span-7">
          <section className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            {/* 4-Step Hint-First Progress Bar */}
            <div className="border-b border-slate-100 p-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Bot className="h-4.5 w-4.5 text-indigo-600 dark:text-emerald-400" />
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Hint-First AI Tutor
                  </span>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    Attempts: {session.attemptsUsed}
                  </span>
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                    Hints: {session.hintsGiven}
                  </span>
                  <button
                    type="button"
                    onClick={handleResetSession}
                    disabled={isLoading}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-0.5 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-4 gap-1.5 text-[11px] font-medium">
                {[
                  { n: 1, label: '1. Understand' },
                  { n: 2, label: '2. Attempt' },
                  { n: 3, label: '3. Hint/Eval' },
                  { n: 4, label: '4. Solution' },
                ].map((s) => (
                  <div
                    key={s.n}
                    className={`rounded-lg px-2 py-1 text-center transition ${
                      currentStep >= s.n
                        ? 'bg-indigo-50 font-semibold text-indigo-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-400 dark:bg-slate-900 dark:text-slate-500'
                    }`}
                  >
                    {s.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Messages */}
            <div className="max-h-[420px] min-h-[220px] space-y-3.5 overflow-y-auto p-5">
              {session.messages.length === 0 && !isLoading && (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300">
                  {isCustomMode
                    ? 'Click "Start Tutor" above to analyze your custom problem and get Hint 1.'
                    : 'Initializing Step 1 (Problem breakdown + Hint 1)...'}
                </div>
              )}

              {session.messages.map((msg, idx) => {
                if (msg.role === 'learner') {
                  return (
                    <div key={idx} className="flex justify-end animate-fade-slide-up">
                      <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-slate-900 px-4 py-3 text-sm text-white dark:bg-indigo-600">
                        <div className="mb-1 flex items-center gap-1.5 text-[11px] text-slate-300">
                          <User className="h-3 w-3" />
                          <span>Your Attempt</span>
                        </div>
                        <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                      </div>
                    </div>
                  );
                }

                const badge =
                  msg.kind === 'correct'
                    ? { label: 'Correct!', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300', Icon: CheckCircle2 }
                    : msg.kind === 'redirect'
                      ? { label: 'Redirect', cls: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300', Icon: ShieldAlert }
                      : msg.kind === 'solution'
                        ? { label: 'Solution Revealed', cls: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300', Icon: Eye }
                        : { label: msg.kind === 'intro_hint' ? 'Step 1 · Understand & Hint 1' : `Feedback & Hint ${msg.hintNumber || ''}`, cls: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300', Icon: Lightbulb };

                const Icon = badge.Icon;

                return (
                  <div key={idx} className="flex justify-start animate-fade-slide-up">
                    <div className="max-w-[92%] rounded-2xl rounded-bl-sm border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100">
                      <div className="mb-1.5 flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                        >
                          <Icon className="h-3 w-3" />
                          {badge.label}
                        </span>
                      </div>
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    </div>
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-600 dark:bg-emerald-400" />
                    Thinking with Gemini...
                  </div>
                </div>
              )}

              {errorInfo && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                    <div>
                      <p className="font-semibold">AI Tutor Notice</p>
                      <p className="mt-1 leading-relaxed">{errorInfo.message}</p>
                    </div>
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Input Footer */}
            <div className="rounded-b-2xl border-t border-slate-100 bg-slate-50/50 p-5 dark:border-slate-800 dark:bg-slate-900/40">
              <label
                htmlFor="universal-attempt"
                className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <span>Your Attempt (reasoning, trace, pseudocode, or code)</span>
                <span className="font-normal text-slate-400">Any language welcome</span>
              </label>

              <textarea
                id="universal-attempt"
                rows={4}
                value={attemptInput}
                onChange={(e) => setAttemptInput(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !isLoading) {
                    e.preventDefault();
                    handleSubmitAttempt();
                  }
                }}
                disabled={isLoading || session.solutionRevealed}
                placeholder={
                  session.solutionRevealed
                    ? 'Complete solution shown below. Click Reset or select another problem.'
                    : 'Explain your logic or paste code here...'
                }
                className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:disabled:bg-slate-900"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={handleRevealSolution}
                  disabled={isLoading || session.attemptsUsed < 1 || session.solutionRevealed}
                  title={
                    session.attemptsUsed < 1
                      ? 'Submit at least 1 attempt first (Hint-First Learning)'
                      : 'Reveal complete solution and explanation'
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  {session.attemptsUsed < 1 ? (
                    <Lock className="h-3.5 w-3.5 text-slate-400" />
                  ) : (
                    <Eye className="h-3.5 w-3.5 text-indigo-500 dark:text-emerald-400" />
                  )}
                  {session.attemptsUsed < 1
                    ? 'Attempt First to Unlock Solution'
                    : 'Reveal Complete Solution'}
                </button>

                <button
                  type="button"
                  onClick={handleSubmitAttempt}
                  disabled={isLoading || session.solutionRevealed}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  <Send className="h-4 w-4" />
                  Submit Attempt
                </button>
              </div>
            </div>
          </section>

          {/* Step 4: Worked Solution Card */}
          {session.workedSolution && (
            <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-sm animate-fade-slide-up dark:border-emerald-500/30 dark:bg-[#111827]">
              <div className="flex items-center gap-2">
                <Code2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Complete Solution & Explanation
                </h3>
              </div>

              <div className="mt-3 space-y-3 text-sm text-slate-700 dark:text-slate-300">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Approach
                  </p>
                  <p className="mt-1 leading-relaxed">{session.workedSolution.approach}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Step-by-Step Reasoning
                  </p>
                  <p className="mt-1 whitespace-pre-wrap leading-relaxed">
                    {session.workedSolution.reasoning}
                  </p>
                </div>

                {session.workedSolution.code && (
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <span>Code ({session.workedSolution.codeLanguage})</span>
                    </div>
                    <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-emerald-300">
                      <code>{session.workedSolution.code}</code>
                    </pre>
                  </div>
                )}

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Why This Solution Works
                  </p>
                  <p className="mt-1 leading-relaxed">{session.workedSolution.whyItWorks}</p>
                </div>

                {session.nextStep && (
                  <div className="rounded-xl border border-emerald-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
                    <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-emerald-400">
                      <Compass className="h-3.5 w-3.5" />
                      <span>Recommended Next Step</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">
                      {session.nextStep}
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

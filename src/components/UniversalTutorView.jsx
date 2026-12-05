import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  Eye,
  Lightbulb,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Terminal,
  User,
} from 'lucide-react';
import {
  getMainTopicById,
  PROBLEMS,
  TOPICS,
} from '../../shared/curriculumData.js';
import { createInitialUniversalSession } from '../../shared/universalTutorEngine.js';
import { LearningTracePanel } from './LearningTracePanel.jsx';

export function UniversalTutorView({
  topicId,
  initialPromptText,
  initialCuratedProblem,
  onClearInitialLaunch,
  onMarkCompleted,
  onRecordHistory,
}) {
  const topicMeta = getMainTopicById(topicId) || getMainTopicById('other-problems');
  const [questionInput, setQuestionInput] = useState('');
  const [attemptInput, setAttemptInput] = useState('');
  const [showPracticeBank, setShowPracticeBank] = useState(false);

  const [session, setSession] = useState(() =>
    createInitialUniversalSession({
      id: 'custom',
      topicId,
      title: topicMeta.name,
      statement: '',
      tutorStyle: topicMeta.tutorStyle,
    })
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null);

  const activeRequestIdRef = useRef(0);
  const loggedSessionKeyRef = useRef('');
  const bottomRef = useRef(null);

  // Reset workspace when switching topics, or auto-launch if jumped from Dashboard
  useEffect(() => {
    setErrorInfo(null);
    setAttemptInput('');
    loggedSessionKeyRef.current = '';

    if (initialCuratedProblem) {
      const probObj = {
        ...initialCuratedProblem,
        topicId,
      };
      const fresh = createInitialUniversalSession(probObj);
      setQuestionInput(probObj.statement);
      setSession(fresh);
      onClearInitialLaunch?.();
      startQuestion(probObj.statement, probObj, fresh);
      return;
    }

    if (initialPromptText) {
      const probObj = {
        id: 'custom',
        topicId,
        title: `${topicMeta.name} Question`,
        statement: initialPromptText,
        tutorStyle: topicMeta.tutorStyle,
      };
      const fresh = createInitialUniversalSession(probObj);
      setQuestionInput(initialPromptText);
      setSession(fresh);
      onClearInitialLaunch?.();
      startQuestion(initialPromptText, probObj, fresh);
      return;
    }

    setQuestionInput('');
    setSession(
      createInitialUniversalSession({
        id: 'custom',
        topicId,
        title: topicMeta.name,
        statement: '',
        tutorStyle: topicMeta.tutorStyle,
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId, initialPromptText, initialCuratedProblem?.id]);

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
          problemId: problemObj?.id && problemObj.id !== 'custom' ? problemObj.id : undefined,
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

      const nextSess = payload.session;
      setSession(nextSess);

      if (action === 'attempt') {
        setAttemptInput('');
      }

      if (nextSess.solved && problemObj?.id && problemObj.id !== 'custom') {
        onMarkCompleted?.(problemObj.id);
      }

      if (nextSess.solved || nextSess.solutionRevealed) {
        const key = `${topicId}:${nextSess.problemStatement}:${nextSess.solved ? 'solved' : 'revealed'}`;
        if (loggedSessionKeyRef.current !== key) {
          loggedSessionKeyRef.current = key;
          onRecordHistory?.({
            topicId,
            question: nextSess.problemStatement || nextSess.problemTitle,
            outcome: nextSess.solved ? 'Solved' : 'Solution Shown',
            attempts: nextSess.attemptsUsed,
            hints: nextSess.hintsGiven,
          });
        }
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

  const startQuestion = (rawText, overrideProblem = null, overrideSession = null) => {
    const text = (rawText || '').trim();
    if (!text) return;

    const probObj = overrideProblem || {
      id: 'custom',
      topicId,
      title: `${topicMeta.name}: ${text.slice(0, 56)}`,
      statement: text,
      tutorStyle: topicMeta.tutorStyle,
    };

    const fresh = overrideSession || createInitialUniversalSession(probObj);
    loggedSessionKeyRef.current = '';
    setSession(fresh);
    setAttemptInput('');
    callUniversalApi({
      action: 'start',
      message: text,
      problemObj: probObj,
      currentSession: fresh,
    });
  };

  const handlePromptSubmit = (e) => {
    e?.preventDefault();
    startQuestion(questionInput);
  };

  const handleSubmitAttempt = () => {
    if (!session.started || isLoading) return;
    callUniversalApi({
      action: 'attempt',
      message: attemptInput,
      problemObj: {
        id: session.problemId,
        topicId,
        title: session.problemTitle,
        statement: session.problemStatement,
        tutorStyle: session.tutorStyle,
      },
      currentSession: session,
    });
  };

  const handleShowFullSolution = () => {
    if (!session.started || isLoading) return;
    callUniversalApi({
      action: 'reveal_solution',
      message: '',
      problemObj: {
        id: session.problemId,
        topicId,
        title: session.problemTitle,
        statement: session.problemStatement,
        tutorStyle: session.tutorStyle,
      },
      currentSession: session,
    });
  };

  const handleNewQuestion = () => {
    activeRequestIdRef.current += 1;
    loggedSessionKeyRef.current = '';
    setQuestionInput('');
    setAttemptInput('');
    setErrorInfo(null);
    setIsLoading(false);
    setSession(
      createInitialUniversalSession({
        id: 'custom',
        topicId,
        title: topicMeta.name,
        statement: '',
        tutorStyle: topicMeta.tutorStyle,
      })
    );
  };

  const currentStep =
    session.solutionRevealed || session.solved
      ? 4
      : session.attemptsUsed > 0
        ? 3
        : session.started
          ? 2
          : 1;

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {/* Modern Prompt Input Bar (KamandPrompt-inspired) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                {topicMeta.commandTag}
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                HINT-FIRST MODE
              </span>
            </div>
            <h2 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
              {topicMeta.name}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              {topicMeta.description}
            </p>
          </div>

          {session.started && (
            <button
              type="button"
              onClick={handleNewQuestion}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              New Question
            </button>
          )}
        </div>

        {/* Natural-Language Question Prompt Bar */}
        <form onSubmit={handlePromptSubmit} className="mt-4">
          <label
            htmlFor="topic-question-input"
            className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Ask a natural-language {topicMeta.name.toLowerCase()} question or problem
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-mono text-sm font-bold text-indigo-600 dark:text-emerald-400">
                $
              </span>
              <input
                id="topic-question-input"
                type="text"
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                placeholder={topicMeta.placeholder}
                className="w-full rounded-xl border border-slate-300 bg-slate-50/70 py-2.5 pr-3.5 pl-8 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:ring-emerald-500/20"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || !questionInput.trim()}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Get First Hint
            </button>
          </div>
        </form>

        {/* Quick Example Chips */}
        {topicMeta.examples.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Try:
            </span>
            {topicMeta.examples.map((example) => (
              <button
                key={example}
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setQuestionInput(example);
                  startQuestion(example);
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-500/50 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-300"
              >
                {example}
              </button>
            ))}
          </div>
        )}

        {/* Optional Curated CS Problem Picker inside Other Problems */}
        {topicId === 'other-problems' && (
          <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowPracticeBank((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              <Terminal className="h-3.5 w-3.5" />
              <span>Browse Curated CS &amp; Programming Problems ({PROBLEMS.length})</span>
              {showPracticeBank ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            {showPracticeBank && (
              <div className="mt-3 grid max-h-56 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                {PROBLEMS.map((prob) => {
                  const sub = TOPICS.find((t) => t.id === prob.topicId);
                  return (
                    <button
                      key={prob.id}
                      type="button"
                      onClick={() => {
                        const probObj = { ...prob, topicId: 'other-problems' };
                        setQuestionInput(prob.statement);
                        setShowPracticeBank(false);
                        startQuestion(
                          prob.statement,
                          probObj,
                          createInitialUniversalSession(probObj)
                        );
                      }}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 text-left transition hover:border-indigo-300 hover:bg-white dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500/50"
                    >
                      <span className="font-mono text-[10px] text-slate-400">
                        {sub?.name} · {prob.difficulty}
                      </span>
                      <p className="mt-0.5 truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                        {prob.title}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Main Two-Column Tutor Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Active Question Summary & Adaptive Evidence Trace */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-emerald-400">
              Active Question
            </p>
            <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
              {session.started ? session.problemTitle : `Ready for ${topicMeta.name}`}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {session.started
                ? session.problemStatement
                : 'Enter any question in the prompt bar above (or click a starter example) to receive your first guided hint.'}
            </p>
          </section>

          <LearningTracePanel
            checkpoints={session.checkpoints}
            title="Concept Understanding"
            subtitle="Adaptive Evidence Trace"
          />
        </div>

        {/* Right: Hint-First Interactive Conversation & Solution */}
        <div className="space-y-6 lg:col-span-7">
          <section className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#111827]">
            {/* Progress Header */}
            <div className="border-b border-slate-100 p-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Bot className="h-4.5 w-4.5 text-indigo-600 dark:text-emerald-400" />
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Step-by-Step Hint Tutor
                  </span>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    Attempts: {session.attemptsUsed}
                  </span>
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                    Hints: {session.hintsGiven}
                  </span>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-4 gap-1.5 text-[11px] font-medium">
                {[
                  { n: 1, label: '1. Ask' },
                  { n: 2, label: '2. Hint 1' },
                  { n: 3, label: '3. Guess & Hint' },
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
            <div className="max-h-[420px] min-h-[240px] space-y-3.5 overflow-y-auto p-5">
              {session.messages.length === 0 && !isLoading && (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300">
                  Type a question like{' '}
                  <span className="font-mono font-semibold text-slate-900 dark:text-emerald-300">
                    {topicMeta.examples[0] || 'What is 2+2?'}
                  </span>{' '}
                  in the prompt bar above and click <strong>Get First Hint</strong>. The AI will guide you step by step without spoiling the answer.
                </div>
              )}

              {session.messages.map((msg, idx) => {
                if (msg.role === 'learner') {
                  return (
                    <div key={idx} className="flex justify-end animate-fade-slide-up">
                      <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-slate-900 px-4 py-3 text-sm text-white dark:bg-indigo-600">
                        <div className="mb-1 flex items-center gap-1.5 text-[11px] text-slate-300">
                          <User className="h-3 w-3" />
                          <span>
                            {msg.kind === 'question'
                              ? 'Your Question'
                              : msg.kind === 'reveal_solution'
                                ? 'Requested Solution'
                                : `Your Attempt #${msg.attemptNumber || ''}`}
                          </span>
                        </div>
                        <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                      </div>
                    </div>
                  );
                }

                const badge =
                  msg.kind === 'correct'
                    ? {
                        label: 'Correct!',
                        cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
                        Icon: CheckCircle2,
                      }
                    : msg.kind === 'redirect'
                      ? {
                          label: 'Redirect',
                          cls: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
                          Icon: ShieldAlert,
                        }
                      : msg.kind === 'solution'
                        ? {
                            label: 'Full Solution',
                            cls: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300',
                            Icon: Eye,
                          }
                        : {
                            label:
                              msg.kind === 'intro_hint'
                                ? 'Problem Breakdown & Hint 1'
                                : `Feedback & Hint ${msg.hintNumber || ''}`,
                            cls: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
                            Icon: Lightbulb,
                          };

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

            {/* Attempt Input Footer */}
            <div className="rounded-b-2xl border-t border-slate-100 bg-slate-50/50 p-5 dark:border-slate-800 dark:bg-slate-900/40">
              <label
                htmlFor="universal-attempt"
                className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <span>Your Answer, Guess, or Solution</span>
                <span className="font-normal text-slate-400">
                  {session.solutionRevealed
                    ? 'Completed'
                    : session.started
                      ? 'Ctrl/Cmd + Enter to submit'
                      : 'Start a question above first'}
                </span>
              </label>

              <textarea
                id="universal-attempt"
                rows={3}
                value={attemptInput}
                onChange={(e) => setAttemptInput(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !isLoading) {
                    e.preventDefault();
                    handleSubmitAttempt();
                  }
                }}
                disabled={isLoading || !session.started || session.solutionRevealed}
                placeholder={
                  session.solutionRevealed
                    ? 'Solution shown below. Click "New Question" above to try another!'
                    : session.started
                      ? 'Type your answer or reasoning here (e.g., "4", "15", or code)...'
                      : 'Enter a question in the prompt bar above first.'
                }
                className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:disabled:bg-slate-900"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={handleShowFullSolution}
                  disabled={isLoading || !session.started || session.solutionRevealed}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Eye className="h-3.5 w-3.5 text-indigo-500 dark:text-emerald-400" />
                  Show Full Solution
                </button>

                <button
                  type="button"
                  onClick={handleSubmitAttempt}
                  disabled={isLoading || !session.started || session.solutionRevealed}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  <Send className="h-4 w-4" />
                  Submit Answer
                </button>
              </div>
            </div>
          </section>

          {/* Complete Solution Card */}
          {session.workedSolution && (
            <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-sm animate-fade-slide-up dark:border-emerald-500/30 dark:bg-[#111827]">
              <div className="flex items-center gap-2">
                <Code2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Complete Solution &amp; Explanation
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

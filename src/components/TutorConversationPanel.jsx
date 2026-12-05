import React, { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  Bot,
  Eye,
  HelpCircle,
  Lightbulb,
  Send,
  ShieldAlert,
  User,
} from 'lucide-react';

function getTutorBadge(msg) {
  if (msg.kind === 'hint') {
    return {
      label: `Hint ${msg.hintNumber || ''}`.trim(),
      className:
        'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
      Icon: Lightbulb,
    };
  }
  if (msg.kind === 'clarification') {
    return {
      label: 'Neutral Clarification',
      className:
        'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
      Icon: HelpCircle,
    };
  }
  if (msg.kind === 'redirect') {
    return {
      label: 'Redirect',
      className:
        'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
      Icon: ShieldAlert,
    };
  }
  if (msg.kind === 'summary') {
    return {
      label: 'Assessment',
      className:
        'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
      Icon: Bot,
    };
  }
  if (msg.kind === 'solution') {
    return {
      label: 'Worked Solution',
      className:
        'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300',
      Icon: Eye,
    };
  }
  return {
    label: 'TraceTutor',
    className: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    Icon: Bot,
  };
}

export function TutorConversationPanel({
  state,
  input,
  onInputChange,
  onSubmit,
  onShowSolution,
  isLoading,
  errorInfo,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [state.messages.length, state.runEnded, errorInfo]);

  const handleKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isLoading && !state.runEnded) {
        onSubmit();
      }
    }
  };

  return (
    <section className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm transition-colors dark:border-slate-800 dark:bg-[#111827]">
      {/* Prompt header */}
      <div className="border-b border-slate-100 p-5 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white dark:bg-emerald-600">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              AI Tutoring Session
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Trace Binary Search on the array above to find target{' '}
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                31
              </span>
              . Include each iteration&apos;s{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-slate-800 dark:text-emerald-300">
                low
              </code>
              ,{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-slate-800 dark:text-emerald-300">
                high
              </code>
              ,{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-slate-800 dark:text-emerald-300">
                mid
              </code>
              ,{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-slate-800 dark:text-emerald-300">
                array[mid]
              </code>
              , boundary updates, final index, and how many middle elements were inspected.
            </p>
          </div>
        </div>
      </div>

      {/* Messages area */}
      <div className="max-h-[430px] min-h-[240px] space-y-3.5 overflow-y-auto p-5">
        {state.messages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300">
            <p className="font-medium text-slate-800 dark:text-slate-100">
              Ready for Turn 1 of 3
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Write your trace in natural language or as a step-by-step table below. You
              have up to 3 turns and up to 2 progressive hints.
            </p>
          </div>
        ) : (
          state.messages.map((msg, idx) => {
            const isLearner = msg.role === 'learner';

            if (isLearner) {
              return (
                <div key={idx} className="flex justify-end animate-fade-slide-up">
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-slate-900 px-4 py-3 text-sm text-white shadow-xs dark:bg-indigo-600">
                    <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-300 dark:text-indigo-100">
                      <User className="h-3 w-3" />
                      <span>You · Turn {msg.turn}</span>
                    </div>
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  </div>
                </div>
              );
            }

            const { label, className, Icon } = getTutorBadge(msg);

            return (
              <div key={idx} className="flex justify-start animate-fade-slide-up">
                <div className="max-w-[90%] rounded-2xl rounded-bl-sm border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100">
                  <div className="mb-1.5 flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${className}`}
                    >
                      <Icon className="h-3 w-3" />
                      {label}
                    </span>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500">
                      Turn {msg.turn}
                    </span>
                  </div>
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                </div>
              </div>
            );
          })
        )}

        {isLoading && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-600 dark:bg-emerald-400" />
              Evaluating your reasoning with Gemini...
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
                <p className="font-semibold">
                  {errorInfo.isAiFailure
                    ? 'AI Tutor Provider Error (Fallback Notice)'
                    : 'Request Error'}
                </p>
                <p className="mt-1 leading-relaxed text-rose-800 dark:text-rose-200">
                  {errorInfo.message}
                </p>
                {errorInfo.isAiFailure && (
                  <p className="mt-1 font-medium text-rose-700 dark:text-rose-300">
                    Your turn was not consumed. Check your server Gemini API key or retry.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input form */}
      <div className="rounded-b-2xl border-t border-slate-100 bg-slate-50/50 p-5 dark:border-slate-800 dark:bg-slate-900/40">
        <label
          htmlFor="learner-attempt"
          className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200"
        >
          <span>Your Binary Search Trace</span>
          <span className="font-normal text-slate-400 dark:text-slate-500">
            {state.runEnded
              ? 'Run finished'
              : `Turn ${state.turnsUsed + 1} of 3 · Ctrl/Cmd + Enter to submit`}
          </span>
        </label>

        <textarea
          id="learner-attempt"
          rows={4}
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading || state.runEnded}
          placeholder={
            state.runEnded
              ? 'This run has ended. Click "Start New Run" to begin a fresh attempt.'
              : 'Example: Iteration 1: low=0, high=8, mid=4, array[4]=23 < 31 so low=5...'
          }
          className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:ring-emerald-500/20 dark:disabled:bg-slate-900 dark:disabled:text-slate-500"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onShowSolution}
            disabled={isLoading || state.runEnded}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Eye className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            Show Solution
          </button>

          <button
            type="button"
            onClick={onSubmit}
            disabled={isLoading || state.runEnded}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300 dark:bg-emerald-600 dark:hover:bg-emerald-500 dark:disabled:bg-emerald-900 dark:disabled:text-slate-400"
          >
            <Send className="h-4 w-4" />
            Submit Answer
          </button>
        </div>
      </div>
    </section>
  );
}

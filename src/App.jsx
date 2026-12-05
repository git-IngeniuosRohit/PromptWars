import React, { useEffect, useState } from 'react';
import { Cpu, RotateCcw, Sparkles } from 'lucide-react';
import {
  createInitialRunState,
  MAX_CLARIFICATIONS,
  MAX_HINTS,
  MAX_TURNS,
} from '../shared/tutorEngine.js';
import { ConceptCardPanel } from './components/ConceptCardPanel.jsx';
import { LearningTracePanel } from './components/LearningTracePanel.jsx';
import { TutorConversationPanel } from './components/TutorConversationPanel.jsx';
import { UnderstandingSummaryCard } from './components/UnderstandingSummaryCard.jsx';

export default function App() {
  const [runState, setRunState] = useState(() => createInitialRunState());
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null);
  const [health, setHealth] = useState(null);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setHealth(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const sendAction = async ({ action, message }) => {
    if (isLoading || runState.runEnded) return;
    setIsLoading(true);
    setErrorInfo(null);

    try {
      const response = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          message,
          state: runState,
        }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.ok) {
        setErrorInfo({
          isAiFailure: Boolean(payload?.isAiFailure),
          message:
            payload?.error ||
            `Server returned status ${response.status}. Please try again.`,
        });
        return;
      }

      setRunState(payload.state);
      if (action === 'submit') {
        setInput('');
      }
    } catch {
      setErrorInfo({
        isAiFailure: true,
        message:
          'Unable to reach the TraceTutor API endpoint. Confirm the server is running and try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = () => {
    sendAction({ action: 'submit', message: input });
  };

  const handleShowSolution = () => {
    sendAction({ action: 'show_solution', message: '' });
  };

  const handleReset = () => {
    setRunState(createInitialRunState());
    setInput('');
    setErrorInfo(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-900">
                  TraceTutor
                </h1>
                {health && (
                  <span
                    className={`hidden items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium sm:inline-flex ${
                      health.aiConfigured
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                    }`}
                  >
                    <Cpu className="h-3 w-3" />
                    {health.aiConfigured ? health.model : 'API Key Needed'}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                Interactive Binary Search AI Learning Companion
              </p>
            </div>
          </div>

          {/* Live Counters & Reset */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
              <span className="text-slate-400">Turns</span>
              <span className="font-mono text-slate-900">
                {runState.turnsUsed}/{MAX_TURNS}
              </span>
            </div>

            <div className="flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50/70 px-3 py-1 text-xs font-semibold text-amber-900">
              <span className="text-amber-700">Hints</span>
              <span className="font-mono">
                {runState.hintsUsed}/{MAX_HINTS}
              </span>
            </div>

            <div className="hidden items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/70 px-3 py-1 text-xs font-semibold text-sky-900 sm:flex">
              <span className="text-sky-700">Clarification</span>
              <span className="font-mono">
                {runState.clarificationsUsed}/{MAX_CLARIFICATIONS}
              </span>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Start New Run
            </button>
          </div>
        </div>
      </header>

      {/* Main Two-Column Desktop / Responsive Mobile Grid */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Concept Card + Evidence-Based Learning Trace */}
          <div className="space-y-6 lg:col-span-5">
            <ConceptCardPanel runEnded={runState.runEnded} />
            <LearningTracePanel checkpoints={runState.checkpoints} />
          </div>

          {/* Right Column: AI Tutor Workspace + Summary */}
          <div className="space-y-6 lg:col-span-7">
            <TutorConversationPanel
              state={runState}
              input={input}
              onInputChange={setInput}
              onSubmit={handleSubmit}
              onShowSolution={handleShowSolution}
              isLoading={isLoading}
              errorInfo={errorInfo}
            />

            <UnderstandingSummaryCard
              summary={runState.understandingSummary}
              workedSolution={runState.workedSolution}
              onReset={handleReset}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Cpu, Moon, RotateCcw, Sparkles, Sun } from 'lucide-react';
import {
  createInitialRunState,
  MAX_CLARIFICATIONS,
  MAX_HINTS,
  MAX_TURNS,
} from '../shared/tutorEngine.js';
import { ConceptCardPanel } from './components/ConceptCardPanel.jsx';
import { DashboardPanel } from './components/DashboardPanel.jsx';
import { LearningTracePanel } from './components/LearningTracePanel.jsx';
import { TopicNavbar } from './components/TopicNavbar.jsx';
import { TutorConversationPanel } from './components/TutorConversationPanel.jsx';
import { UnderstandingSummaryCard } from './components/UnderstandingSummaryCard.jsx';
import { UniversalTutorView } from './components/UniversalTutorView.jsx';

export default function App() {
  // Active tab: defaults to 'binary-search' so the Featured Official Challenge is always primary
  const [activeTab, setActiveTab] = useState('binary-search');
  const [selectedDashboardProblem, setSelectedDashboardProblem] = useState(null);

  // Theme state (persisted in localStorage)
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('tracetutor_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('tracetutor_theme', theme);
    } catch {}
  }, [theme]);

  // Completed curated problems persisted locally (no PII/login)
  const [completedIds, setCompletedIds] = useState(() => {
    try {
      const raw = localStorage.getItem('tracetutor_completed_problems');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [binarySearchCompleted, setBinarySearchCompleted] = useState(() => {
    try {
      return localStorage.getItem('tracetutor_bs_completed') === 'true';
    } catch {
      return false;
    }
  });

  const markProblemCompleted = (problemId) => {
    setCompletedIds((prev) => {
      if (prev.includes(problemId)) return prev;
      const next = [...prev, problemId];
      try {
        localStorage.setItem('tracetutor_completed_problems', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  // Original Featured Binary Search State (100% preserved)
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
      if (payload.state.understandingSummary?.label === 'Demonstrated Understanding' || payload.state.understandingSummary?.label === 'Developing') {
        setBinarySearchCompleted(true);
        try {
          localStorage.setItem('tracetutor_bs_completed', 'true');
        } catch {}
      }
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

  const handleSelectProblemFromDashboard = (prob) => {
    setSelectedDashboardProblem(prob);
    setActiveTab(prob.topicId);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-[#090d16] dark:text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-[#0b101b]/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm dark:from-emerald-500 dark:to-cyan-600">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  TraceTutor
                </h1>
                {health && (
                  <span
                    className={`hidden items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[11px] font-medium sm:inline-flex ${
                      health.aiConfigured
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30'
                        : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30'
                    }`}
                  >
                    <Cpu className="h-3 w-3" />
                    {health.aiConfigured ? health.model : 'API Key Needed'}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hint-First AI Programming &amp; Algorithm Companion
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Show Binary Search official counters when on the Featured Binary Search tab */}
            {activeTab === 'binary-search' && (
              <>
                <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  <span className="text-slate-400">Turns</span>
                  <span className="font-mono text-slate-900 dark:text-white">
                    {runState.turnsUsed}/{MAX_TURNS}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50/70 px-3 py-1 text-xs font-semibold text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                  <span className="text-amber-700 dark:text-amber-400">Hints</span>
                  <span className="font-mono">
                    {runState.hintsUsed}/{MAX_HINTS}
                  </span>
                </div>

                <div className="hidden items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/70 px-3 py-1 text-xs font-semibold text-sky-900 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300 sm:flex">
                  <span className="text-sky-700 dark:text-sky-400">Clarification</span>
                  <span className="font-mono">
                    {runState.clarificationsUsed}/{MAX_CLARIFICATIONS}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Start New Run
                </button>
              </>
            )}

            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-indigo-600" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Topic Navigation Tabs */}
        <TopicNavbar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setSelectedDashboardProblem(null);
            setActiveTab(tab);
          }}
          completedIds={completedIds}
        />
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {activeTab === 'binary-search' ? (
          /* Featured Original Challenge — 100% Preserved Two-Column Layout */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div className="space-y-6 lg:col-span-5">
              <ConceptCardPanel runEnded={runState.runEnded} />
              <LearningTracePanel checkpoints={runState.checkpoints} />
            </div>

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
        ) : activeTab === 'dashboard' ? (
          <DashboardPanel
            completedIds={completedIds}
            binarySearchCompleted={binarySearchCompleted}
            onSelectTopic={(topicId) => {
              setSelectedDashboardProblem(null);
              setActiveTab(topicId);
            }}
            onSelectProblem={handleSelectProblemFromDashboard}
          />
        ) : (
          <UniversalTutorView
            topicId={activeTab}
            initialProblem={selectedDashboardProblem}
            completedIds={completedIds}
            onMarkCompleted={markProblemCompleted}
          />
        )}
      </main>
    </div>
  );
}

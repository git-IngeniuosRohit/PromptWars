import React, { useEffect, useState } from 'react';
import { Cpu, Menu, Moon, RotateCcw, Sun } from 'lucide-react';
import {
  createInitialRunState,
  MAX_CLARIFICATIONS,
  MAX_HINTS,
  MAX_TURNS,
} from '../shared/tutorEngine.js';
import { ConceptCardPanel } from './components/ConceptCardPanel.jsx';
import { DashboardPanel } from './components/DashboardPanel.jsx';
import { HistoryPanel } from './components/HistoryPanel.jsx';
import { LearningTracePanel } from './components/LearningTracePanel.jsx';
import { SettingsPanel } from './components/SettingsPanel.jsx';
import { Sidebar } from './components/Sidebar.jsx';
import { TutorConversationPanel } from './components/TutorConversationPanel.jsx';
import { UnderstandingSummaryCard } from './components/UnderstandingSummaryCard.jsx';
import { UniversalTutorView } from './components/UniversalTutorView.jsx';

const TAB_TITLES = {
  dashboard: 'Dashboard',
  'binary-search': 'Binary Search (Primary Challenge)',
  addition: 'Addition Tutor',
  subtraction: 'Subtraction Tutor',
  multiplication: 'Multiplication Tutor',
  division: 'Division Tutor',
  'other-problems': 'Other Problems',
  history: 'Learning History',
  settings: 'Settings',
};

export default function App() {
  // Primary featured default: Binary Search
  const [activeTab, setActiveTab] = useState('binary-search');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Pending deep-link prompt or curated problem launched from Dashboard
  const [launchPromptText, setLaunchPromptText] = useState('');
  const [launchCuratedProblem, setLaunchCuratedProblem] = useState(null);

  // Sidebar collapse state (persisted)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('tracetutor_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('tracetutor_sidebar_collapsed', String(sidebarCollapsed));
    } catch {}
  }, [sidebarCollapsed]);

  // Theme state (persisted)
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

  // Local learning progress & history (no PII/login)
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

  const [learningHistory, setLearningHistory] = useState(() => {
    try {
      const raw = localStorage.getItem('tracetutor_history');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const recordHistory = (entry) => {
    setLearningHistory((prev) => {
      const next = [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: new Date().toISOString(),
          ...entry,
        },
        ...prev,
      ].slice(0, 50);
      try {
        localStorage.setItem('tracetutor_history', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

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

  const clearHistory = () => {
    setLearningHistory([]);
    try {
      localStorage.removeItem('tracetutor_history');
    } catch {}
  };

  const resetProgress = () => {
    setCompletedIds([]);
    setBinarySearchCompleted(false);
    try {
      localStorage.removeItem('tracetutor_completed_problems');
      localStorage.removeItem('tracetutor_bs_completed');
    } catch {}
  };

  // Official Binary Search State (100% preserved)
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
      if (payload.state.runEnded && payload.state.understandingSummary) {
        recordHistory({
          topicId: 'binary-search',
          question: 'Trace Binary Search on [3, 8, 12, 17, 23, 31, 38, 42, 56] for target 31',
          outcome: payload.state.understandingSummary.label,
          attempts: payload.state.turnsUsed,
          hints: payload.state.hintsUsed,
        });
        if (
          payload.state.understandingSummary.label === 'Demonstrated Understanding' ||
          payload.state.understandingSummary.label === 'Developing'
        ) {
          setBinarySearchCompleted(true);
          try {
            localStorage.setItem('tracetutor_bs_completed', 'true');
          } catch {}
        }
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

  const handleSelectTab = (tab) => {
    setLaunchPromptText('');
    setLaunchCuratedProblem(null);
    setActiveTab(tab);
  };

  const handleLaunchPrompt = (topicId, promptText) => {
    setLaunchCuratedProblem(null);
    setLaunchPromptText(promptText);
    setActiveTab(topicId);
  };

  const handleSelectCuratedProblem = (problem) => {
    setLaunchPromptText('');
    setLaunchCuratedProblem(problem);
    setActiveTab('other-problems');
  };

  const isUniversalTopic = [
    'addition',
    'subtraction',
    'multiplication',
    'division',
    'other-problems',
  ].includes(activeTab);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-[#090d16] dark:text-slate-100">
      {/* Left Collapsible Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        historyCount={learningHistory.length}
      />

      {/* Right Workspace Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-[#0b101b]/90">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation sidebar"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 lg:hidden"
              >
                <Menu className="h-4.5 w-4.5" />
              </button>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white sm:text-base">
                    {TAB_TITLES[activeTab] || 'PromptWar'}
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
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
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

              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {theme === 'dark' ? (
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-indigo-600" />
                )}
                <span className="hidden md:inline">
                  {theme === 'dark' ? 'Light' : 'Dark'}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Container */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
          {activeTab === 'binary-search' && (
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
          )}

          {activeTab === 'dashboard' && (
            <DashboardPanel
              completedIds={completedIds}
              binarySearchCompleted={binarySearchCompleted}
              historyCount={learningHistory.length}
              onSelectTopic={handleSelectTab}
              onLaunchPrompt={handleLaunchPrompt}
              onSelectCuratedProblem={handleSelectCuratedProblem}
            />
          )}

          {isUniversalTopic && (
            <UniversalTutorView
              topicId={activeTab}
              initialPromptText={launchPromptText}
              initialCuratedProblem={launchCuratedProblem}
              onClearInitialLaunch={() => {
                setLaunchPromptText('');
                setLaunchCuratedProblem(null);
              }}
              onMarkCompleted={markProblemCompleted}
              onRecordHistory={recordHistory}
            />
          )}

          {activeTab === 'history' && (
            <HistoryPanel
              history={learningHistory}
              onClearHistory={clearHistory}
              onSelectTopic={handleSelectTab}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPanel
              theme={theme}
              onSetTheme={setTheme}
              sidebarCollapsed={sidebarCollapsed}
              onSetSidebarCollapsed={setSidebarCollapsed}
              health={health}
              onClearHistory={clearHistory}
              onResetProgress={resetProgress}
            />
          )}
        </main>
      </div>
    </div>
  );
}

import React from 'react';
import { Check, Cpu, Moon, PanelLeft, Settings, ShieldCheck, Sun, Trash2 } from 'lucide-react';

export function SettingsPanel({
  theme,
  onSetTheme,
  sidebarCollapsed,
  onSetSidebarCollapsed,
  health,
  onClearHistory,
  onResetProgress,
}) {
  return (
    <div className="space-y-6 animate-fade-slide-up">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-emerald-400">
              $ ./tracetutor --config
            </p>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Workspace Settings
            </h2>
          </div>
        </div>
      </section>

      {/* Theme Selection */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Appearance Theme
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Your selected theme is saved automatically across page reloads.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onSetTheme('light')}
            className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${
              theme === 'light'
                ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20'
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-amber-500 shadow-xs ring-1 ring-slate-200">
                <Sun className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Light Mode
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Crisp daylight SaaS palette
                </p>
              </div>
            </div>
            {theme === 'light' && (
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white">
                <Check className="h-3.5 w-3.5" />
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onSetTheme('dark')}
            className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${
              theme === 'dark'
                ? 'border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500/20'
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 ring-1 ring-slate-700">
                <Moon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Dark Mode
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Kamand Prompt terminal-inspired dark theme
                </p>
              </div>
            </div>
            {theme === 'dark' && (
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white">
                <Check className="h-3.5 w-3.5" />
              </span>
            )}
          </button>
        </div>
      </section>

      {/* Navigation & AI Status */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center gap-2">
            <PanelLeft className="h-4.5 w-4.5 text-indigo-600 dark:text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Sidebar Layout
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Choose whether the desktop left sidebar stays expanded or compact.
          </p>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => onSetSidebarCollapsed(false)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                !sidebarCollapsed
                  ? 'bg-slate-900 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              Expanded Sidebar
            </button>
            <button
              type="button"
              onClick={() => onSetSidebarCollapsed(true)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                sidebarCollapsed
                  ? 'bg-slate-900 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              Collapsed Icons
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center gap-2">
            <Cpu className="h-4.5 w-4.5 text-indigo-600 dark:text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              AI Backend Status
            </h3>
          </div>
          <div className="mt-3 space-y-1.5 font-mono text-xs text-slate-600 dark:text-slate-300">
            <p>
              Primary Model:{' '}
              <span className="font-semibold text-slate-900 dark:text-emerald-400">
                {health?.primaryModel || health?.model || 'gemini-3.8-flash'}
              </span>
            </p>
            <p>
              Fallback Model:{' '}
              <span className="font-semibold text-slate-900 dark:text-cyan-400">
                {health?.fallbackModel || 'gemini-3.5-flash-lite'}
              </span>
            </p>
            <p className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              <span>
                Server Key:{' '}
                {health?.aiConfigured ? 'Configured securely on server' : 'Not detected'}
              </span>
            </p>
          </div>
        </section>
      </div>

      {/* Local Data Reset */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Local Storage &amp; Session Data
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          All history and progress are stored strictly in your browser. No personal data is collected.
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Learning History
          </button>
          <button
            type="button"
            onClick={onResetProgress}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Reset Topic Completion
          </button>
        </div>
      </section>
    </div>
  );
}

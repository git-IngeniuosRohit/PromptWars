import React from 'react';
import { LayoutDashboard, Sparkles, Star, Terminal } from 'lucide-react';
import { TOPICS } from '../../shared/curriculumData.js';

export function TopicNavbar({ activeTab, onSelectTab, completedIds }) {
  return (
    <nav
      aria-label="Topics Navigation"
      className="border-b border-slate-200 bg-white/75 backdrop-blur-sm transition-colors dark:border-slate-800 dark:bg-[#0d1320]/90"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto px-4 py-2.5 no-scrollbar sm:px-6 lg:px-8">
        {/* Featured Primary Official Challenge Tab */}
        <button
          type="button"
          onClick={() => onSelectTab('binary-search')}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
            activeTab === 'binary-search'
              ? 'bg-indigo-600 text-white shadow-xs dark:bg-emerald-600'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <Star className="h-3.5 w-3.5 fill-current" />
          <span>Binary Search</span>
          <span
            className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
              activeTab === 'binary-search'
                ? 'bg-white/20 text-white'
                : 'bg-indigo-100 text-indigo-700 dark:bg-emerald-500/20 dark:text-emerald-300'
            }`}
          >
            Featured
          </span>
        </button>

        {/* Dashboard Tab */}
        <button
          type="button"
          onClick={() => onSelectTab('dashboard')}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
            activeTab === 'dashboard'
              ? 'bg-slate-900 text-white shadow-xs dark:bg-indigo-600'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <LayoutDashboard className="h-3.5 w-3.5" />
          <span>Dashboard</span>
          <span className="rounded-md bg-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {completedIds.length}
          </span>
        </button>

        <span className="mx-1 h-4 w-px shrink-0 bg-slate-200 dark:bg-slate-800" />

        {/* Topic Tabs */}
        {TOPICS.filter((t) => !t.featured).map((topic) => {
          const isActive = activeTab === topic.id;
          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => onSelectTab(topic.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                isActive
                  ? 'bg-slate-900 font-semibold text-white shadow-xs dark:bg-indigo-600'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <span>{topic.name}</span>
            </button>
          );
        })}

        {/* Universal Custom Problem Tab */}
        <button
          type="button"
          onClick={() => onSelectTab('custom')}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
            activeTab === 'custom'
              ? 'border-indigo-600 bg-indigo-600 text-white dark:border-emerald-500 dark:bg-emerald-600'
              : 'border-dashed border-slate-300 text-indigo-700 hover:border-indigo-400 hover:bg-indigo-50/50 dark:border-slate-700 dark:text-emerald-400 dark:hover:border-emerald-500/60 dark:hover:bg-emerald-500/10'
          }`}
        >
          <Terminal className="h-3.5 w-3.5" />
          <span>Custom Problem</span>
          <Sparkles className="h-3 w-3" />
        </button>
      </div>
    </nav>
  );
}

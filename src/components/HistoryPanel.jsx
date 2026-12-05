import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Eye, History, Trash2 } from 'lucide-react';

const TOPIC_LABELS = {
  'binary-search': 'Binary Search',
  addition: 'Addition',
  subtraction: 'Subtraction',
  multiplication: 'Multiplication',
  division: 'Division',
  'other-problems': 'Other Problems',
};

export function HistoryPanel({ history, onClearHistory, onSelectTopic }) {
  const [topicFilter, setTopicFilter] = useState('All');

  const filtered = useMemo(() => {
    if (topicFilter === 'All') return history;
    return history.filter((item) => item.topicId === topicFilter);
  }, [history, topicFilter]);

  return (
    <div className="space-y-5 animate-fade-slide-up">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <History className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-emerald-400">
                $ cat ./learning-history.log
              </p>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Learning History ({history.length})
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter history by topic"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="All">All Topics</option>
              {Object.entries(TOPIC_LABELS).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>

            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear History
              </button>
            )}
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-8 text-center dark:border-slate-700 dark:bg-[#111827]/60">
          <Clock className="mx-auto h-8 w-8 text-slate-400 dark:text-slate-500" />
          <h3 className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
            No Learning Sessions Recorded Yet
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Complete a Binary Search trace or solve a question in Addition, Subtraction, Multiplication, Division, or Other Problems to log your progress here.
          </p>
          <button
            type="button"
            onClick={() => onSelectTopic('binary-search')}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            Start Binary Search
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>
      ) : (
        <div className="space-y-3">
          {filtered.map((entry) => {
            const isPositive =
              entry.outcome === 'Solved' ||
              entry.outcome === 'Demonstrated Understanding' ||
              entry.outcome === 'Developing';

            return (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-indigo-200 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-emerald-500/40"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-emerald-300">
                      {TOPIC_LABELS[entry.topicId] || entry.topicId}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        isPositive
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30'
                          : 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30'
                      }`}
                    >
                      {isPositive ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <Eye className="h-3 w-3" />
                      )}
                      {entry.outcome}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                      {new Date(entry.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {entry.question}
                  </p>
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    Attempts: {entry.attempts} · Hints: {entry.hints}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectTopic(entry.topicId)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Open Topic
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Divide,
  Filter,
  FolderCode,
  History,
  Minus,
  Plus,
  Sparkles,
  Star,
  Terminal,
  X,
} from 'lucide-react';
import {
  DIFFICULTIES,
  MAIN_TOPICS,
  PROBLEMS,
  TOPICS,
} from '../../shared/curriculumData.js';

const TOPIC_ICONS = {
  'binary-search': Star,
  addition: Plus,
  subtraction: Minus,
  multiplication: X,
  division: Divide,
  'other-problems': Terminal,
};

const DIFFICULTY_BADGE = {
  Beginner:
    'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
  Intermediate:
    'bg-amber-50 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
  Advanced:
    'bg-rose-50 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
};

export function DashboardPanel({
  completedIds,
  binarySearchCompleted,
  historyCount,
  onSelectTopic,
  onLaunchPrompt,
  onSelectCuratedProblem,
}) {
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [topicFilter, setTopicFilter] = useState('All');

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);
  const binarySearchTopic = MAIN_TOPICS.find((t) => t.id === 'binary-search');
  const secondaryTopics = MAIN_TOPICS.filter((t) => t.id !== 'binary-search');

  const filteredProblems = useMemo(() => {
    return PROBLEMS.filter((p) => {
      if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;
      if (topicFilter !== 'All' && p.topicId !== topicFilter) return false;
      return true;
    });
  }, [difficultyFilter, topicFilter]);

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {/* Primary Flagship Binary Search Hero Card */}
      <section className="relative overflow-hidden rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-violet-50/70 p-6 shadow-sm transition-all duration-200 hover:shadow-md dark:border-emerald-500/35 dark:from-[#0f172a] dark:via-[#111827] dark:to-emerald-950/30">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white dark:bg-emerald-600">
                <Star className="h-3 w-3 fill-current" />
                Primary Feature
              </span>
              <span className="rounded-md bg-white/80 px-2 py-0.5 font-mono text-xs text-indigo-700 ring-1 ring-indigo-200 dark:bg-slate-900 dark:text-emerald-400 dark:ring-slate-700">
                {binarySearchTopic.commandTag}
              </span>
              {binarySearchCompleted && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  Completed
                </span>
              )}
            </div>

            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              Binary Search Interactive Trace
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {binarySearchTopic.description}
            </p>

            {/* Quick Concept Card Strip */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                Array:
              </span>
              {[3, 8, 12, 17, 23, 31, 38, 42, 56].map((val) => (
                <span
                  key={val}
                  className={`rounded-md px-2 py-0.5 font-mono text-xs font-semibold ${
                    val === 31
                      ? 'bg-indigo-600 text-white dark:bg-emerald-600'
                      : 'bg-white text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'
                  }`}
                >
                  {val}
                </span>
              ))}
              <span className="ml-1 font-mono text-xs font-semibold text-indigo-700 dark:text-emerald-400">
                Target = 31
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
            <button
              type="button"
              onClick={() => onSelectTopic('binary-search')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-indigo-700 active:translate-y-0 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <Sparkles className="h-4 w-4" />
              Open Binary Search
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectTopic('history')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <History className="h-3.5 w-3.5" />
              History ({historyCount})
            </button>
          </div>
        </div>
      </section>

      {/* Main Topic Selection Grid */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Interactive Learning Topics
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ask natural-language questions and learn step by step with progressive hints.
            </p>
          </div>
          <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
            Hint-First · No Spoiled Answers
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {secondaryTopics.map((topic) => {
            const Icon = TOPIC_ICONS[topic.id] || Terminal;
            return (
              <div
                key={topic.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-[#111827] dark:hover:border-emerald-500/50"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition-colors group-hover:bg-indigo-50 group-hover:text-indigo-600 dark:bg-slate-800 dark:text-emerald-400 dark:group-hover:bg-emerald-500/15">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      {topic.commandTag}
                    </span>
                  </div>

                  <h4 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                    {topic.name}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {topic.description}
                  </p>

                  {topic.examples.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {topic.examples.slice(0, 2).map((ex) => (
                        <button
                          key={ex}
                          type="button"
                          onClick={() => onLaunchPrompt(topic.id, ex)}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-left font-mono text-[11px] text-slate-600 transition hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-500/50 dark:hover:text-emerald-300"
                        >
                          &ldquo;{ex}&rdquo;
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <span className="font-mono text-[11px] font-semibold uppercase text-slate-400 dark:text-slate-500">
                    {topic.badge}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectTopic(topic.id)}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-600 dark:bg-slate-800 dark:hover:bg-emerald-600"
                  >
                    Open Topic
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Curated Programming Practice Bank (Other Problems) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <FolderCode className="h-4.5 w-4.5 text-indigo-600 dark:text-emerald-400" />
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Programming Practice Bank ({filteredProblems.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Launch any curated problem into the Universal Hint-First Tutor.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Filter className="h-3.5 w-3.5" />
            </div>

            <select
              aria-label="Filter by topic"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="All">All Subtopics</option>
              {TOPICS.filter((t) => !t.featured).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>

            <div className="flex flex-wrap gap-1">
              {['All', ...DIFFICULTIES].map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setDifficultyFilter(diff)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    difficultyFilter === diff
                      ? 'bg-slate-900 text-white dark:bg-emerald-600'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredProblems.map((prob) => {
            const isDone = completedSet.has(prob.id);
            const subtopic = TOPICS.find((t) => t.id === prob.topicId);

            return (
              <button
                key={prob.id}
                type="button"
                onClick={() => onSelectCuratedProblem(prob)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-left transition hover:border-indigo-300 hover:bg-white dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-emerald-500/50 dark:hover:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {subtopic?.name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isDone && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          Done
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${DIFFICULTY_BADGE[prob.difficulty]}`}
                      >
                        {prob.difficulty}
                      </span>
                    </div>
                  </div>
                  <h4 className="mt-1.5 text-sm font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-emerald-400">
                    {prob.title}
                  </h4>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                    {prob.statement}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Filter,
  FolderCode,
  Sparkles,
  Star,
  Terminal,
} from 'lucide-react';
import {
  DIFFICULTIES,
  getRecommendedNextProblem,
  PROBLEMS,
  TOPICS,
} from '../../shared/curriculumData.js';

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
  onSelectTopic,
  onSelectProblem,
}) {
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [topicFilter, setTopicFilter] = useState('All');

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);
  const totalProblems = PROBLEMS.length + 1; // +1 for Featured Binary Search challenge
  const totalCompleted = completedIds.length + (binarySearchCompleted ? 1 : 0);
  const progressPct = Math.round((totalCompleted / totalProblems) * 100);

  const recommended = useMemo(
    () => getRecommendedNextProblem(completedIds),
    [completedIds]
  );

  const filteredProblems = useMemo(() => {
    return PROBLEMS.filter((p) => {
      if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;
      if (topicFilter !== 'All' && p.topicId !== topicFilter) return false;
      return true;
    });
  }, [difficultyFilter, topicFilter]);

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {/* Top Progress + Recommended Next + Custom CTA */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827] lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-emerald-400">
              $ tracetutor --progress
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {totalCompleted}/{totalProblems} solved
            </span>
          </div>

          <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
            Learning Dashboard
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Hint-first AI tutoring across 9 computer science tracks and custom problems.
          </p>

          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
              <span className="text-slate-600 dark:text-slate-300">Overall Completion</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-emerald-400">
                {progressPct}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onSelectTopic('binary-search')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <Star className="h-3.5 w-3.5 fill-current" />
              Featured: Binary Search
            </button>

            <button
              type="button"
              onClick={() => onSelectTopic('custom')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Terminal className="h-3.5 w-3.5" />
              Ask Custom Problem
            </button>
          </div>
        </section>

        {/* Recommended Next Problem */}
        <section className="flex flex-col justify-between rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/70 to-white p-5 shadow-sm dark:border-emerald-500/30 dark:from-emerald-500/10 dark:to-[#111827] lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-emerald-400">
                <Compass className="h-4 w-4" />
                <span>Recommended Next Problem</span>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${DIFFICULTY_BADGE[recommended.difficulty]}`}
              >
                {recommended.difficulty}
              </span>
            </div>

            <h3 className="mt-2.5 text-base font-bold text-slate-900 dark:text-white">
              {recommended.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {recommended.statement}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-indigo-100 pt-3.5 dark:border-slate-800">
            <div className="flex flex-wrap gap-1.5">
              {recommended.concepts.map((concept) => (
                <span
                  key={concept}
                  className="rounded-lg bg-white px-2 py-0.5 font-mono text-[11px] text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700"
                >
                  {concept}
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onSelectProblem(recommended)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Start Hint-First Tutor
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      </div>

      {/* Topic Cards Grid */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Curriculum Tracks (9 Topics)
          </h3>
          <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
            Select any track to practice
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.map((topic) => {
            const topicProblems = PROBLEMS.filter((p) => p.topicId === topic.id);
            const total = topic.featured ? 1 : topicProblems.length;
            const done = topic.featured
              ? binarySearchCompleted
                ? 1
                : 0
              : topicProblems.filter((p) => completedSet.has(p.id)).length;

            return (
              <div
                key={topic.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
                  topic.featured
                    ? 'border-indigo-300 bg-indigo-50/40 dark:border-emerald-500/40 dark:bg-emerald-500/5'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-medium text-indigo-600 dark:text-emerald-400">
                      {topic.commandTag}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${DIFFICULTY_BADGE[topic.defaultDifficulty]}`}
                    >
                      {topic.defaultDifficulty}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {topic.name}
                    </h4>
                    {topic.featured && (
                      <span className="rounded bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white dark:bg-emerald-600">
                        OFFICIAL
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {topic.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {done}/{total} completed
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectTopic(topic.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    Open
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Filterable Problem Explorer */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <FolderCode className="h-4.5 w-4.5 text-indigo-600 dark:text-emerald-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              All Practice Problems ({filteredProblems.length})
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Filter className="h-3.5 w-3.5" />
              <span>Filter:</span>
            </div>

            <select
              aria-label="Filter by topic"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="All">All Topics</option>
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
            const topic = TOPICS.find((t) => t.id === prob.topicId);

            return (
              <button
                key={prob.id}
                type="button"
                onClick={() => onSelectProblem(prob)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-left transition hover:border-indigo-300 hover:bg-white dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-emerald-500/50 dark:hover:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {topic?.name}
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

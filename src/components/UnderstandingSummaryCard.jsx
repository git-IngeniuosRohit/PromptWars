import React from 'react';
import { Award, Compass, RotateCcw, Table2 } from 'lucide-react';

const LABEL_THEMES = {
  'Demonstrated Understanding': {
    container:
      'border-emerald-200 bg-emerald-50/70 dark:border-emerald-500/30 dark:bg-emerald-500/10',
    badge: 'bg-emerald-600 text-white',
    title: 'text-emerald-950 dark:text-emerald-200',
  },
  Developing: {
    container:
      'border-amber-200 bg-amber-50/70 dark:border-amber-500/30 dark:bg-amber-500/10',
    badge: 'bg-amber-500 text-white',
    title: 'text-amber-950 dark:text-amber-200',
  },
  'Getting Started': {
    container:
      'border-indigo-200 bg-indigo-50/70 dark:border-indigo-500/30 dark:bg-indigo-500/10',
    badge: 'bg-indigo-600 text-white',
    title: 'text-indigo-950 dark:text-indigo-200',
  },
};

export function UnderstandingSummaryCard({ summary, workedSolution, onReset }) {
  if (!summary && !workedSolution) return null;

  const theme = LABEL_THEMES[summary?.label] || LABEL_THEMES['Getting Started'];

  return (
    <div className="space-y-4 animate-fade-slide-up">
      {workedSolution && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-center gap-2">
            <Table2 className="h-4.5 w-4.5 text-indigo-600 dark:text-emerald-400" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Complete Reference Trace (Target = {workedSolution.final.target})
            </h3>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[460px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  <th className="py-2 pr-3 font-semibold">Iteration</th>
                  <th className="py-2 pr-3 font-semibold">low</th>
                  <th className="py-2 pr-3 font-semibold">high</th>
                  <th className="py-2 pr-3 font-semibold">mid</th>
                  <th className="py-2 pr-3 font-semibold">array[mid]</th>
                  <th className="py-2 font-semibold">Comparison & Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-slate-800 dark:divide-slate-800 dark:text-slate-200">
                {workedSolution.iterations.map((row) => (
                  <tr key={row.iteration}>
                    <td className="py-2 pr-3 font-sans font-semibold text-slate-700 dark:text-slate-300">
                      #{row.iteration}
                    </td>
                    <td className="py-2 pr-3">{row.low}</td>
                    <td className="py-2 pr-3">{row.high}</td>
                    <td className="py-2 pr-3 font-bold text-indigo-700 dark:text-emerald-400">
                      {row.mid}
                    </td>
                    <td className="py-2 pr-3">{row.value}</td>
                    <td className="py-2 font-sans text-slate-700 dark:text-slate-300">
                      {row.comparison}. <span className="font-semibold">{row.action}</span>.
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Target = <strong className="font-mono">{workedSolution.final.target}</strong>
            </span>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Final Index = <strong className="font-mono">{workedSolution.final.index}</strong>
            </span>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Middle Elements Inspected ={' '}
              <strong className="font-mono">
                {workedSolution.final.middleElementsInspected}
              </strong>{' '}
              ({workedSolution.final.midSequence.join(' → ')})
            </span>
          </div>
        </section>
      )}

      {summary && (
        <section className={`rounded-2xl border p-5 shadow-sm ${theme.container}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Award className={`h-5 w-5 ${theme.title}`} />
              <h3 className={`text-sm font-semibold ${theme.title}`}>
                Understanding Summary
              </h3>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${theme.badge}`}>
              {summary.label}
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
            {summary.reason}
          </p>

          <div className="mt-4 rounded-xl border border-white/80 bg-white/85 p-3.5 dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              <Compass className="h-3.5 w-3.5 text-indigo-600 dark:text-emerald-400" />
              <span>Recommended Next Step</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {summary.nextStep}
            </p>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              <RotateCcw className="h-4 w-4" />
              Start New Run
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

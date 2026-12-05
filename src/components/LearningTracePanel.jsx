import React from 'react';
import { Activity, CheckCircle2, CircleDashed, Sparkles } from 'lucide-react';

const STATUS_STYLES = {
  Demonstrated: {
    badge:
      'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  Developing: {
    badge:
      'bg-amber-50 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
    icon: Sparkles,
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  'Not yet demonstrated': {
    badge:
      'bg-slate-100 text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-700',
    icon: CircleDashed,
    iconColor: 'text-slate-400 dark:text-slate-500',
  },
};

export function LearningTracePanel({ checkpoints, title = 'Concept Checkpoints', subtitle = 'Evidence-Based Learning Trace' }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-[#111827]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <Activity className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {subtitle}
            </p>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {title}
            </h2>
          </div>
        </div>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        Statuses update dynamically from evidence in your explanations during this run.
      </p>

      <div className="mt-4 space-y-2.5">
        {checkpoints.map((cp, index) => {
          const style = STATUS_STYLES[cp.status] || STATUS_STYLES['Not yet demonstrated'];
          const Icon = style.icon;

          return (
            <div
              key={cp.id}
              className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900/60"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} />
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                    {index + 1}. {cp.label}
                  </span>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}
                >
                  {cp.status}
                </span>
              </div>
              <p className="mt-1.5 pl-6 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {cp.evidence}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

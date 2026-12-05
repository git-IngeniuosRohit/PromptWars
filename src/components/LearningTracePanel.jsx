import React from 'react';
import { Activity, CheckCircle2, CircleDashed, Sparkles } from 'lucide-react';

const STATUS_STYLES = {
  Demonstrated: {
    badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    bar: 'bg-emerald-500',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  Developing: {
    badge: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
    bar: 'bg-amber-400',
    icon: Sparkles,
    iconColor: 'text-amber-600',
  },
  'Not yet demonstrated': {
    badge: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
    bar: 'bg-slate-200',
    icon: CircleDashed,
    iconColor: 'text-slate-400',
  },
};

export function LearningTracePanel({ checkpoints }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Activity className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Evidence-Based Learning Trace
            </p>
            <h2 className="text-base font-semibold text-slate-900">
              Concept Checkpoints
            </h2>
          </div>
        </div>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-slate-500">
        Statuses update dynamically from evidence in your explanations during this run.
      </p>

      <div className="mt-4 space-y-2.5">
        {checkpoints.map((cp, index) => {
          const style = STATUS_STYLES[cp.status] || STATUS_STYLES['Not yet demonstrated'];
          const Icon = style.icon;

          return (
            <div
              key={cp.id}
              className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 transition-colors duration-200"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} />
                  <span className="text-xs font-semibold text-slate-800">
                    {index + 1}. {cp.label}
                  </span>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}
                >
                  {cp.status}
                </span>
              </div>
              <p className="mt-1.5 pl-6 text-xs leading-relaxed text-slate-600">
                {cp.evidence}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

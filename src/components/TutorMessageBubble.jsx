import React from 'react';
import {
  Bot,
  CheckCircle2,
  Eye,
  HelpCircle,
  Lightbulb,
  ShieldAlert,
  User,
} from 'lucide-react';

const TUTOR_BADGES = {
  hint: (msg) => ({
    label: `Hint ${msg.hintNumber || ''}`.trim(),
    className:
      'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300',
    Icon: Lightbulb,
  }),
  intro_hint: () => ({
    label: 'Problem Breakdown & Hint 1',
    className:
      'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300',
    Icon: Lightbulb,
  }),
  clarification: () => ({
    label: 'Neutral Clarification',
    className: 'bg-sky-100 text-sky-900 dark:bg-sky-500/20 dark:text-sky-300',
    Icon: HelpCircle,
  }),
  redirect: () => ({
    label: 'Redirect',
    className: 'bg-rose-100 text-rose-900 dark:bg-rose-500/20 dark:text-rose-300',
    Icon: ShieldAlert,
  }),
  summary: () => ({
    label: 'Assessment',
    className:
      'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-300',
    Icon: Bot,
  }),
  correct: () => ({
    label: 'Correct!',
    className:
      'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-300',
    Icon: CheckCircle2,
  }),
  solution: () => ({
    label: 'Worked Solution',
    className:
      'bg-indigo-100 text-indigo-900 dark:bg-indigo-500/20 dark:text-indigo-300',
    Icon: Eye,
  }),
};

export const TutorMessageBubble = React.memo(function TutorMessageBubble({
  msg,
  learnerLabel,
  metaLabel,
}) {
  if (msg.role === 'learner') {
    return (
      <div className="flex justify-end animate-fade-slide-up">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-slate-900 px-4 py-3 text-sm text-white shadow-xs dark:bg-indigo-600">
          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-300 dark:text-indigo-100">
            <User className="h-3 w-3" aria-hidden="true" />
            <span>{learnerLabel}</span>
          </div>
          <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
        </div>
      </div>
    );
  }

  const badgeFactory = TUTOR_BADGES[msg.kind];
  const badge = badgeFactory
    ? badgeFactory(msg)
    : {
        label: 'TraceTutor',
        className:
          'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
        Icon: Bot,
      };
  const { label, className, Icon } = badge;

  return (
    <div className="flex justify-start animate-fade-slide-up">
      <div className="max-w-[92%] rounded-2xl rounded-bl-sm border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100">
        <div className="mb-1.5 flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${className}`}
          >
            <Icon className="h-3 w-3" aria-hidden="true" />
            {label}
          </span>
          {metaLabel && (
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {metaLabel}
            </span>
          )}
        </div>
        <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
      </div>
    </div>
  );
});

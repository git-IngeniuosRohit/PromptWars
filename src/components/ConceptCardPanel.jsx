import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Crosshair } from 'lucide-react';
import { CONCEPT_CARD, REFERENCE_TRACE } from '../../shared/binarySearchData.js';

export const ConceptCardPanel = React.memo(function ConceptCardPanel({ runEnded }) {
  const [rulesExpanded, setRulesExpanded] = useState(true);
  const [previewStep, setPreviewStep] = useState(null);

  const activeIteration =
    runEnded && previewStep !== null ? REFERENCE_TRACE.iterations[previewStep] : null;

  return (
    <section
      aria-labelledby="concept-card-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors dark:border-slate-800 dark:bg-[#111827]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
            <BookOpen className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-emerald-400">
              Concept Card
            </p>
            <h2
              id="concept-card-heading"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              {CONCEPT_CARD.title}
            </h2>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-200">
          <Crosshair
            className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400"
            aria-hidden="true"
          />
          <span>Target:</span>
          <span className="font-mono text-sm font-bold text-indigo-900 dark:text-white">
            {CONCEPT_CARD.target}
          </span>
        </div>
      </div>

      {/* Zero-indexed array visualization */}
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Sorted Array (zero-based indexing)
          </span>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            length = 9 (0..8)
          </span>
        </div>

        <div
          role="list"
          aria-label="Zero-indexed sorted array for Binary Search: 3, 8, 12, 17, 23, 31, 38, 42, 56"
          className="grid grid-cols-9 gap-1.5 sm:gap-2"
        >
          {CONCEPT_CARD.array.map((value, idx) => {
            const isLow = activeIteration && idx === activeIteration.low;
            const isHigh = activeIteration && idx === activeIteration.high;
            const isMid = activeIteration && idx === activeIteration.mid;
            const outOfRange =
              activeIteration && (idx < activeIteration.low || idx > activeIteration.high);

            return (
              <div
                key={idx}
                role="listitem"
                aria-label={`Index ${idx}, value ${value}`}
                className="flex flex-col items-center gap-1"
              >
                <span className="font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {idx}
                </span>
                <div
                  className={`flex h-10 w-full items-center justify-center rounded-lg border font-mono text-sm font-semibold transition-all duration-200 sm:h-11 ${
                    isMid
                      ? 'border-indigo-500 bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-200 dark:border-emerald-400 dark:bg-emerald-600 dark:ring-emerald-500/30'
                      : outOfRange
                        ? 'border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-500'
                        : 'border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100'
                  }`}
                >
                  {value}
                </div>
                <div className="flex min-h-4 flex-wrap justify-center gap-0.5 text-[9px] font-bold uppercase tracking-tight">
                  {isLow && (
                    <span className="rounded bg-emerald-100 px-1 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                      L
                    </span>
                  )}
                  {isMid && (
                    <span className="rounded bg-indigo-100 px-1 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300">
                      M
                    </span>
                  )}
                  {isHigh && (
                    <span className="rounded bg-amber-100 px-1 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300">
                      H
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Post-run interactive trace stepper */}
        {runEnded && (
          <div className="mt-3 rounded-xl border border-indigo-100 bg-indigo-50/50 p-2.5 dark:border-indigo-500/20 dark:bg-indigo-500/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-indigo-900 dark:text-indigo-200">
                Visual Trace Replay:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {REFERENCE_TRACE.iterations.map((iter, i) => (
                  <button
                    key={iter.iteration}
                    type="button"
                    aria-pressed={previewStep === i}
                    onClick={() => setPreviewStep(previewStep === i ? null : i)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      previewStep === i
                        ? 'bg-indigo-600 text-white shadow-xs dark:bg-emerald-600'
                        : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-700'
                    }`}
                  >
                    Iter {iter.iteration} (mid={iter.mid})
                  </button>
                ))}
              </div>
            </div>
            {activeIteration && (
              <p className="mt-2 font-mono text-xs text-indigo-900 dark:text-emerald-300">
                low={activeIteration.low}, high={activeIteration.high}, mid={activeIteration.mid}{' '}
                (array[{activeIteration.mid}]={activeIteration.value}) → {activeIteration.action}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Rules */}
      <div className="mt-4 border-t border-slate-100 pt-3.5 dark:border-slate-800">
        <button
          type="button"
          aria-expanded={rulesExpanded}
          aria-controls="binary-search-rules-list"
          onClick={() => setRulesExpanded((prev) => !prev)}
          className="flex w-full items-center justify-between text-left text-xs font-semibold uppercase tracking-wider text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100"
        >
          <span>Binary Search Rules</span>
          {rulesExpanded ? (
            <ChevronUp className="h-4 w-4 text-slate-400" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
          )}
        </button>

        {rulesExpanded && (
          <ul
            id="binary-search-rules-list"
            className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300"
          >
            {CONCEPT_CARD.rules.map((rule) => (
              <li key={rule} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400 dark:bg-emerald-400"
                />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
});

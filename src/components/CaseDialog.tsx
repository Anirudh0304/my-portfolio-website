"use client";

import { useEffect, useRef } from "react";
import type { Stage } from "@/lib/content";

/** Problem, approach, and result for one stage's case. Native modal dialog. */
export default function CaseDialog({ stage, onClose }: { stage: Stage | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (stage && !d.open) d.showModal();
    if (!stage && d.open) d.close();
  }, [stage]);

  const rows: [string, string][] = stage?.case
    ? [
        ["Problem", stage.case.problem],
        ["Approach", stage.case.approach],
        ["Result", stage.case.result],
      ]
    : [];

  return (
    <dialog
      ref={ref}
      className="case-dialog"
      aria-labelledby="case-title"
      data-lenis-prevent
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {stage?.case && (
        <div className="p-6 md:p-8">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="label text-muted">
                {stage.name} · {stage.sub}
              </p>
              <h3 id="case-title" className="display mt-2 text-[34px] leading-[1.05]">
                {stage.caseTitle}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close the case"
              className="-mt-1 -mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line hover:border-navy"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {rows.map(([k, v]) => (
              <div key={k} className="grid gap-1 py-4 md:grid-cols-[7rem_1fr] md:gap-6">
                <dt className="label pt-1 text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </dialog>
  );
}

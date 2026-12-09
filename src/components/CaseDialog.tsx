"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CASE_EVENT, cases, growthCasePath } from "@/lib/content";

const dialogCases = cases.filter((item) => item.slug !== "agent-skills");

const ROWS = [
  ["problem", "Problem"],
  ["role", "My role"],
  ["decision", "Decision"],
  ["tradeoff", "Tradeoff"],
  ["result", "Result"],
  ["artifact", "Artifact"],
] as const;
const num = (n: number) => String(n).padStart(2, "0");

/** One Revspot case: Problem, My role, Decision, Tradeoff, Result, Artifact. Native modal dialog. */
export default function CaseDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const from = useRef<HTMLElement | null>(null);
  const [index, setIndex] = useState<number | null>(null);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const { slug, from: el } = (e as CustomEvent<{ slug: string; from: HTMLElement | null }>).detail;
      const i = dialogCases.findIndex((c) => c.slug === slug);
      if (i < 0) return;
      from.current = el ?? (document.activeElement as HTMLElement | null);
      setIndex(i);
    };
    window.addEventListener(CASE_EVENT, onOpen);
    return () => window.removeEventListener(CASE_EVENT, onOpen);
  }, []);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (index !== null && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    }
  }, [index]);

  const close = useCallback(() => ref.current?.open && ref.current.close(), []);
  // Esc, the Close button and the backdrop all end here.
  const onClose = () => {
    document.documentElement.style.overflow = "";
    setIndex(null);
    const el = from.current;
    from.current = null;
    requestAnimationFrame(() => el?.focus({ preventScroll: true }));
  };
  const title = useRef<HTMLHeadingElement>(null);
  const go = (step: number) => {
    setIndex((i) => (i === null ? i : (i + step + dialogCases.length) % dialogCases.length));
    ref.current?.scrollTo(0, 0);
    title.current?.focus({ preventScroll: true });
  };

  const c = index !== null ? dialogCases[index] : null;
  const next = index !== null ? dialogCases[(index + 1) % dialogCases.length] : null;

  return (
    <dialog
      ref={ref}
      className="case-dialog"
      aria-labelledby="case-title"
      data-lenis-prevent
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          go(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(-1);
        }
      }}
    >
      {c && next && (
        <div className="px-5 py-6 md:px-9 md:py-[30px]">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="label text-muted">{c.kicker}</p>
              <h3 id="case-title" ref={title} tabIndex={-1} className="display mt-2 text-[32px] leading-[1.05] md:text-[40px]">
                {c.title}
              </h3>
              <p className="mt-2 text-[16px] text-muted">{c.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close the case"
              className="-mt-1 -mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line hover:border-navy"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          {c.chips.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="About this case">
              {c.chips.map((chip) => (
                <li key={chip} className="border border-line px-2.5 py-1 font-mono text-[12px]">
                  {chip}
                </li>
              ))}
            </ul>
          )}
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {ROWS.filter(([k]) => c.rows[k]).map(([k, label]) => (
              <div key={k} className="grid gap-1 py-4 md:grid-cols-[150px_1fr] md:gap-0">
                <dt className="pt-1 font-mono text-[12px] tracking-[0.02em] text-muted uppercase">{label}</dt>
                <dd className="text-[16px] leading-[1.55]">{c.rows[k]}</dd>
              </div>
            ))}
          </dl>
          {c.slug === "agent-evals" && (
            <Link href={growthCasePath} className="ink-link mt-3 inline-flex min-h-11 items-center text-[16px]">
              Read the growth-agent case study
            </Link>
          )}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <p className="label text-muted">
              {num(index! + 1)} / {num(dialogCases.length)} · ← → to move between cases
            </p>
            <button type="button" onClick={() => go(1)} className="ink-link inline-flex min-h-11 items-center text-left text-[16px]">
              Next case: {next.title} →
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

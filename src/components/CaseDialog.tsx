"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CASE_EVENT, cases } from "@/lib/content";

const dialogCases = cases.filter((item) => item.slug !== "agent-skills" && item.slug !== "agent-evals");

const ROWS = [
  ["problem", "Problem"],
  ["role", "My role"],
  ["decision", "Decision"],
  ["tradeoff", "Tradeoff"],
  ["result", "Result"],
  ["artifact", "Artifact"],
] as const;
const num = (n: number) => String(n).padStart(2, "0");
const supportsClosedBy = () => typeof HTMLDialogElement !== "undefined" && "closedBy" in HTMLDialogElement.prototype;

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
      history.replaceState(null, "", "#case/" + slug);
      setIndex(i);
    };
    const sync = () => {
      const i = dialogCases.findIndex(c => location.hash === "#case/" + c.slug);
      if (i >= 0) {
        from.current = document.getElementById("case-" + dialogCases[i].slug);
        setIndex(i);
      } else ref.current?.close();
    };
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener(CASE_EVENT, onOpen);
    return () => { window.removeEventListener("hashchange", sync); window.removeEventListener(CASE_EVENT, onOpen); };
  }, []);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    // The page underneath stays put through CSS (overscroll-behavior on the dialog and its
    // backdrop), not by locking <html>, which would drop the scrollbar and shift the layout.
    if (index !== null && !d.open) d.showModal();
  }, [index]);

  const close = useCallback(() => ref.current?.open && ref.current.close(), []);
  // Esc, the Close button and the backdrop all end here.
  const onClose = () => {
    if (location.hash.startsWith("#case/")) history.replaceState(null, "", "#work");
    setIndex(null);
    const el = from.current;
    from.current = null;
    requestAnimationFrame(() => {
      el?.scrollIntoView({ block: "nearest", behavior: "instant" });
      el?.focus({ preventScroll: true });
    });
  };
  const title = useRef<HTMLHeadingElement>(null);
  const go = (step: number) => {
    if (index === null) return;
    const nextIndex = (index + step + dialogCases.length) % dialogCases.length;
    history.replaceState(null, "", "#case/" + dialogCases[nextIndex].slug);
    setIndex(nextIndex);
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
      // Light dismiss: closedby="any" closes on a backdrop click natively. Where closedby is not
      // supported, close only when the click lands outside the dialog's box (the backdrop).
      {...({ closedby: "any" } as Record<string, string>)}
      onClick={(e) => {
        if (supportsClosedBy() || e.target !== e.currentTarget) return;
        const r = e.currentTarget.getBoundingClientRect();
        const inside = r.top <= e.clientY && e.clientY <= r.bottom && r.left <= e.clientX && e.clientX <= r.right;
        if (!inside) close();
      }}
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
              <h1 id="case-title" ref={title} tabIndex={-1} className="display mt-2 text-[32px] leading-[1.05] md:text-[40px]">
                {c.title}
              </h1>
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
          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <p className="label text-muted">
              {num(index! + 1)} / {num(dialogCases.length)}
            </p>
            <button type="button" onClick={() => go(1)} className="ink-link inline-flex min-h-11 items-center text-left text-[16px]">
              Next case · {next.title} →
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

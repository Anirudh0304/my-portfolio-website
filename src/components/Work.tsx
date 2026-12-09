"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { cases, growthCasePath, openCase, projects } from "@/lib/content";
import Viewer from "./Viewer";

const VT = "work-shot";
const [growthCase, evalCase, ...remainingCases] = cases;
const preflightIndex = projects.findIndex((project) => project.slug === "negative-keyword-preflight");
const preflight = projects[preflightIndex];
const row = "group flex min-h-12 w-full items-center justify-between gap-4 border-b border-line py-3 text-left hover:bg-blue/35";

function WorkArrow() {
  return (
    <svg aria-hidden width="20" height="16" viewBox="0 0 20 16" className="shrink-0 transition-transform group-hover:translate-x-1 group-focus-visible:translate-x-1">
      <path d="M1 8h16m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export default function Work() {
  const [open, setOpen] = useState<number | null>(null);
  const rowRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const trigger = useRef<HTMLElement | null>(null);
  const pushed = useRef(false);

  const show = useCallback((i: number | null, viaTransition: boolean) => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const thumb = i !== null ? rowRefs.current[i]?.querySelector<HTMLElement>("[data-thumb]") : null;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (!viaTransition || reduce || !doc.startViewTransition || !thumb) {
      setOpen(i);
      return;
    }
    thumb.style.viewTransitionName = VT;
    doc.startViewTransition(() => {
      thumb.style.viewTransitionName = "";
      flushSync(() => setOpen(i));
    });
  }, []);

  const openAt = (i: number, e?: React.MouseEvent) => {
    if (e?.metaKey || e?.ctrlKey || e?.shiftKey || e?.altKey) return;
    e?.preventDefault();
    trigger.current = rowRefs.current[i];
    history.pushState(null, "", `#work/${projects[i].slug}`);
    pushed.current = true;
    show(i, true);
  };

  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      history.back(); // popstate closes it
    } else {
      history.replaceState(null, "", "#work");
      setOpen(null);
    }
  }, []);

  const onIndex = useCallback((i: number) => history.replaceState(null, "", `#work/${projects[i].slug}`), []);

  // Deep links (#work/<slug>) and the back button.
  useEffect(() => {
    const sync = () => {
      const m = /^#work\/(.+)$/.exec(location.hash);
      const i = m ? projects.findIndex((p) => p.slug === m[1]) : -1;
      if (i >= 0) {
        trigger.current ??= rowRefs.current[i];
        setOpen(i);
      } else {
        pushed.current = false;
        setOpen(null);
      }
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  // Focus returns to the row that opened the viewer, however it was opened. After the dialog
  // has closed and restored its own focus, so ours wins.
  useEffect(() => {
    if (open !== null || !trigger.current) return;
    const el = trigger.current;
    trigger.current = null;
    requestAnimationFrame(() => el.focus({ preventScroll: true }));
  }, [open]);

  return (
    <section id="work" data-section data-tone="paper" aria-labelledby="work-title" className="relative bg-paper">
      <span className="rail top-0 bottom-0" aria-hidden />
      <div className="pr-[var(--edge)] pb-[72px] pl-[var(--col)] pt-[72px] md:pb-[112px]">
        <h2 id="work-title" data-reveal className="display text-[clamp(56px,7vw,100px)]">
          Work
        </h2>

        <article className="mt-8 border-y border-line md:mt-10">
          <Link
            href={growthCasePath}
            aria-labelledby="growth-feature-title growth-feature-action"
            className="group grid w-full items-center gap-6 py-6 text-left hover:bg-blue/35 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-8 md:px-5 md:py-9"
          >
            <span className="block">
              <span id="growth-feature-title" className="display block text-[36px] md:text-[clamp(40px,4.1vw,64px)]">{growthCase.title}</span>
              <span className="mt-2 block text-[15px] font-medium">Revspot.ai · Skill design and evaluation</span>
              <span className="mt-3 block max-w-[54ch] text-[16px] text-muted md:text-[18px]">{growthCase.line}</span>
              <span id="growth-feature-action" className="mt-4 inline-flex items-center gap-3 text-[16px] font-medium">
                <span className="ink-link">Read the case study</span><WorkArrow />
              </span>
            </span>
            <span aria-hidden className="block border border-line bg-blue/55 p-4 md:p-6">
              <span className="display block text-[25px] md:text-[32px]">How a skill gets tested</span>
              <span className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] md:text-[16px]">
                <span>Define the goal</span><span>→</span><span>Check the output</span><span>→</span><span>Revise and rerun</span>
              </span>
              <span className="mt-3 block border-t border-dashed border-muted pt-2 text-[14px]">Illustrative workflow</span>
            </span>
          </Link>
        </article>

        <div className="grid md:grid-cols-2 md:divide-x md:divide-line">
          <button type="button" aria-haspopup="dialog" onClick={(e) => openCase(evalCase.slug, e.currentTarget)}
            aria-labelledby="eval-feature-title eval-feature-action"
            className="group flex flex-col items-start border-b border-line py-6 text-left hover:bg-blue/35 md:p-5 md:py-8">
            <span id="eval-feature-title" className="display text-[32px]">Evaluating the agent’s decisions</span>
            <span className="mt-2 text-[15px] font-medium">Revspot.ai</span>
            <span className="mt-2 max-w-[48ch] text-[16px] text-muted">I wrote checks for what each skill decided and produced, then revised the skills that failed.</span>
            <span id="eval-feature-action" className="mt-4 inline-flex items-center gap-3 text-[16px]"><span className="ink-link">Read the eval case</span><WorkArrow /></span>
          </button>
          <a
            ref={(el) => { rowRefs.current[preflightIndex] = el; }}
            href={`#work/${preflight.slug}`}
            onClick={(e) => openAt(preflightIndex, e)}
            aria-haspopup="dialog"
            aria-labelledby="preflight-title preflight-action"
            className="group grid content-start gap-4 border-b border-line py-6 text-left hover:bg-blue/35 md:p-5 md:py-8"
          >
            <span data-thumb className="relative aspect-[2/1] overflow-hidden border border-line bg-card">
              <Image src={preflight.shot} alt="" fill sizes="(min-width: 768px) 40vw, 85vw" className="object-cover object-top" />
            </span>
            <span>
              <span id="preflight-title" className="display block text-[32px]">{preflight.name}</span>
              <span className="mt-2 block text-[15px] font-medium">{preflight.label}</span>
              <span className="mt-2 block text-[16px] text-muted">Flags intended searches that a proposed negative keyword could block.</span>
              <span id="preflight-action" className="mt-4 inline-flex items-center gap-3 text-[16px]"><span className="ink-link">See the project</span><WorkArrow /></span>
            </span>
          </a>
        </div>

        <h3 className="display mt-10 text-[34px] md:mt-14 md:text-[42px]">More work</h3>
        <div className="mt-5 grid gap-6 md:grid-cols-2 md:gap-10">
          <div>
            <h4 className="mb-2 text-[15px] font-medium">At Revspot.ai</h4>
            <ul className="border-t border-line">
              {remainingCases.map((c) => (
                <li key={c.slug}>
                  <button type="button" className={row} aria-haspopup="dialog" onClick={(e) => openCase(c.slug, e.currentTarget)}>
                    <span>{c.title}</span><WorkArrow />
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="mb-2 text-[15px] font-medium">Independent projects</h4>
            <ul className="border-t border-line">
              {projects.map((project, i) => i !== preflightIndex && (
                <li key={project.slug}>
                  <a ref={(el) => { rowRefs.current[i] = el; }} className={row} href={`#work/${project.slug}`}
                    aria-haspopup="dialog" onClick={(e) => openAt(i, e)}>
                    <span>{project.name}</span><WorkArrow />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <Viewer index={open} onIndex={onIndex} onClose={close} vtName={VT} />
    </section>
  );
}

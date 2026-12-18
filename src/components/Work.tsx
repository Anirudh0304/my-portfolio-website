"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { cases, conversionCasePath, evalsCasePath, growthCasePath, openCase, preflightCasePath, projects, workCaseId } from "@/lib/content";
import { markCaseDeparture } from "./CaseFlightTrail";
import dynamic from "next/dynamic";
import CaseArtifact from "./CaseArtifact";
import { caseArtifacts } from "@/lib/case-artifacts";

const remainingCases = cases.slice(2);
const caseStudies = [
  {
    path: evalsCasePath,
    title: "Which campaign should the agent pause?",
    context: "Revspot.ai · Agent evaluations",
    decision: "I tested whether the agent chose the right action even when its reply sounded convincing.",
    shortTitle: "Agent evaluations",
    action: "Test the decision",
  },
  {
    path: conversionCasePath,
    title: "A missing day made 56 vs. 37 look real",
    context: "Independent prototype · Conversion triage",
    decision: "I changed how my tool handles incomplete reports. This sample shows why a missing row matters.",
    shortTitle: "Conversion triage",
    action: "Compare the reports",
  },
  {
    path: growthCasePath,
    title: "How I made campaign plans testable",
    context: "Revspot.ai · Agent skills",
    decision: "I separated planning from execution so the team could trace a failure to one step.",
    shortTitle: "Agent skills",
    action: "Check a plan",
  },
  {
    path: preflightCasePath,
    title: "Would this edit block a search we need?",
    context: "Independent prototype · Keyword preflight",
    decision: "I built a review tool that distinguishes new conflicts from existing ones before a campaign changes.",
    shortTitle: "Keyword preflight",
    action: "Review the edit",
  },
];
// The viewer (and Embla) load only when a project is first opened, not with the page.
const Viewer = dynamic(() => import("./Viewer"), { ssr: false });
const row = "group flex min-h-12 w-full items-center justify-between gap-4 border-b border-line py-3 text-left hover:bg-blue/35";

function WorkArrow() {
  return (
    <svg aria-hidden width="20" height="16" viewBox="0 0 20 16" className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1 motion-safe:group-active:translate-x-2">
      <path d="M1 8h16m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function focusWorkCard(id: string) {
  const card = document.getElementById(id);
  card?.scrollIntoView({ block: "start", behavior: "instant" });
  card?.focus({ preventScroll: true });
}

export default function Work() {
  const [open, setOpen] = useState<number | null>(null);
  // Mount the viewer on first open and keep it mounted, so closing still restores focus.
  const [viewerMounted, setViewerMounted] = useState(false);
  if (open !== null && !viewerMounted) setViewerMounted(true);
  const rowRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const trigger = useRef<HTMLElement | null>(null);
  const pushed = useRef(false);

  const openAt = (i: number, e?: React.MouseEvent) => {
    if (e?.metaKey || e?.ctrlKey || e?.shiftKey || e?.altKey) return;
    e?.preventDefault();
    trigger.current = rowRefs.current[i];
    history.pushState(null, "", `#work/${projects[i].slug}`);
    pushed.current = true;
    setOpen(i);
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
        const origin = document.activeElement;
        trigger.current ??= origin instanceof HTMLAnchorElement && origin.hash === location.hash ? origin : rowRefs.current[i];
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

  useEffect(() => {
    let frame = 0;
    const focusCase = () => {
      cancelAnimationFrame(frame);
      const id = location.hash.slice(1);
      if (!caseStudies.some(({ path }) => workCaseId(path) === id)) return;
      frame = requestAnimationFrame(() => focusWorkCard(id));
    };
    focusCase();
    window.addEventListener("hashchange", focusCase);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", focusCase);
    };
  }, []);

  // Focus returns to the row that opened the viewer, however it was opened. After the dialog
  // has closed and restored its own focus, so ours wins.
  useEffect(() => {
    if (open !== null || !trigger.current) return;
    const el = trigger.current;
    trigger.current = null;
    requestAnimationFrame(() => {
      el.scrollIntoView({ block: "nearest", behavior: "instant" });
      el.focus({ preventScroll: true });
    });
  }, [open]);

  return (
    <section id="work" data-section data-tone="paper" aria-labelledby="work-title" className="relative bg-paper">
      <span className="rail top-0 bottom-0" aria-hidden />
      <div className="pr-[var(--edge)] pb-[72px] pl-[var(--col)] pt-[72px] md:pb-[112px]">
        <h2 id="work-title" data-reveal className="display text-[clamp(56px,7vw,100px)]">
          Work
        </h2>

        <h3 id="selected-cases" className="sr-only">Case studies</h3>
        <nav aria-label="Jump to a case study" className="mt-3 border-y border-line lg:hidden">
          <ul className="grid grid-cols-2">
            {caseStudies.map((study) => {
              const id = workCaseId(study.path);
              return (
                <li key={id} className="border-line odd:border-r [&:nth-child(n+3)]:border-t">
                  <a
                    href={`#${id}`}
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
                      event.preventDefault();
                      if (location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);
                      focusWorkCard(id);
                    }}
                    className="ink-link flex min-h-11 items-center px-2 py-2 text-[14px]"
                  >
                    {study.shortTitle}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        <ul aria-labelledby="selected-cases" className="mt-4 grid border-t border-line lg:grid-cols-2">
          {caseStudies.map((study) => {
            const artifact = caseArtifacts.get(study.path);
            return (
              <li key={study.path} className="border-b border-line lg:odd:border-r">
                <Link
                  id={workCaseId(study.path)}
                  href={study.path}
                  onClick={(event) => {
                    if (event.defaultPrevented || event.detail === 0 || event.button !== 0 ||
                        event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
                    markCaseDeparture(study.path);
                  }}
                  className="group flex h-full flex-col gap-4 py-5 text-left transition-colors hover:bg-blue/35 focus-visible:bg-blue/35 md:p-6"
                >
                  <span>
                    <span className="mb-2 block text-[15px] font-medium">{study.context}</span>
                    <span className="display block text-[34px] md:text-[clamp(34px,3.1vw,46px)]">{study.title}</span>
                    <span className="mt-2 block max-w-[49ch] text-[16px] text-navy/80">{study.decision}</span>
                  </span>
                  {artifact && <span className="mt-auto"><CaseArtifact artifact={artifact} decorative /></span>}
                  <span className="inline-flex items-center gap-3 text-[16px] font-medium">
                    <span className="ink-link">{study.action}</span><WorkArrow />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <h3 className="display mt-10 text-[34px] md:mt-14 md:text-[42px]">More work</h3>
        <div className="mt-5 grid gap-6 lg:grid-cols-2 md:gap-10">
          <div>
            <h4 className="mb-2 text-[15px] font-medium">At Revspot.ai</h4>
            <ul className="border-t border-line">
              {remainingCases.map((c) => (
                <li key={c.slug}>
                  <button id={`case-${c.slug}`} type="button" className={row} aria-haspopup="dialog" onClick={(e) => openCase(c.slug, e.currentTarget)}>
                    <span>{c.title}</span><WorkArrow />
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="mb-2 text-[15px] font-medium">Independent projects</h4>
            <ul className="border-t border-line">
              {projects.map((project, i) => (
                <li key={project.slug}>
                  <a ref={(el) => { rowRefs.current[i] = el; }} className={row} href={`#work/${project.slug}`}
                    aria-haspopup="dialog" onClick={(e) => openAt(i, e)}>
                    <span>{project.name}<span className="block text-sm text-muted">Preview · {project.cta.label}</span></span><WorkArrow />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {viewerMounted && <Viewer index={open} onIndex={onIndex} onClose={close} />}
    </section>
  );
}

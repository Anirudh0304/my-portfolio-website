"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { cases, openCase, projects } from "@/lib/content";
import Viewer from "./Viewer";

const VT = "work-shot";
const ROW =
  "group relative grid w-full grid-cols-[30px_1fr_72px] items-start gap-x-3 border-l-[3px] border-transparent py-6 pr-2 pl-1 text-left transition-colors duration-[180ms] hover:border-marigold hover:bg-card focus-visible:border-marigold md:grid-cols-[80px_1fr_136px] md:gap-x-0 md:py-7 md:pr-7 md:pl-[5px]";
const NUM =
  "label col-[1/2] row-[1/3] pt-2 text-muted transition-colors duration-[180ms] group-hover:text-navy md:pt-3";
const TITLE =
  "display col-[2/3] row-[1/2] block min-w-0 self-center text-[28px] leading-[1.05] md:max-w-[calc(100%-340px)] md:self-start md:text-[clamp(32px,2.9vw,42px)]";
const TEXT = "col-[2/4] row-[2/3] min-w-0 md:col-[2/3] md:max-w-[calc(100%-340px)]";
const THUMB = "relative col-[3/4] row-[1/2] mt-1 block aspect-[16/10] overflow-hidden border border-line md:row-[1/3] md:mt-2";
const num = (n: number) => String(n).padStart(2, "0");

/** Revspot cases have no screenshots: a paper card with the stage name and a dashed arc. */
function StageCard({ stage }: { stage: string }) {
  return (
    <span className={`${THUMB} bg-paper`} aria-hidden>
      <svg viewBox="0 0 136 85" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        <path d="M 14 70 C 34 20, 96 12, 124 40" fill="none" stroke="var(--navy)" strokeWidth="1" strokeDasharray="4 4" />
      </svg>
      <span className="display absolute bottom-2 left-3 text-[17px] md:text-[22px]">{stage}</span>
    </span>
  );
}

export default function Work() {
  const [open, setOpen] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const rowRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const trigger = useRef<HTMLElement | null>(null);
  const pushed = useRef(false);
  const fine = useRef(false);
  const lastPointer = useRef<{ x: number; y: number } | null>(null);

  // The preview shows only on a fine pointer that really moved inside a row. A row sliding under
  // a still cursor (scrolling) gets a synthetic move at the same screen point, which is ignored.
  useEffect(() => {
    const mq = matchMedia("(hover: hover) and (pointer: fine)");
    fine.current = mq.matches;
    const onMq = () => (fine.current = mq.matches);
    const hide = () => setHover(null);
    mq.addEventListener("change", onMq);
    window.addEventListener("wheel", hide, { passive: true });
    window.addEventListener("scroll", hide, { passive: true });
    return () => {
      mq.removeEventListener("change", onMq);
      window.removeEventListener("wheel", hide);
      window.removeEventListener("scroll", hide);
    };
  }, []);
  const onMove = (i: number) => (e: React.PointerEvent) => {
    if (!fine.current || e.pointerType !== "mouse") return;
    const p = lastPointer.current;
    lastPointer.current = { x: e.screenX, y: e.screenY };
    if (p && p.x === e.screenX && p.y === e.screenY) return;
    setHover(i);
  };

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
    e?.preventDefault();
    trigger.current = rowRefs.current[i];
    setHover(null);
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

        <h3 className="mt-6 font-mono text-[12px] tracking-[0.02em] text-muted uppercase">At Revspot.ai</h3>
        <ol className="mt-3 border-t border-line">
          {cases.map((c, i) => (
            <li key={c.slug} className="border-b border-line">
              <button
                type="button"
                onClick={(e) => openCase(c.slug, e.currentTarget)}
                aria-haspopup="dialog"
                className={ROW}
              >
                <span className={NUM}>{num(i + 1)}</span>
                <span className={TITLE}>{c.title}</span>
                <span className={TEXT}>
                  <span className="mt-2 block max-w-[62ch] text-[16px] text-muted md:mt-3 md:text-[18px]">{c.line}</span>
                </span>
                <StageCard stage={c.stage} />
              </button>
            </li>
          ))}
        </ol>

        <h3 className="mt-14 font-mono text-[12px] tracking-[0.02em] text-muted uppercase">Built independently</h3>
        <ol className="mt-3 border-t border-line">
          {projects.map((p, i) => (
            <li key={p.slug} className="border-b border-line">
              <a
                ref={(el) => {
                  rowRefs.current[i] = el;
                }}
                href={`#work/${p.slug}`}
                onClick={(e) => openAt(i, e)}
                onPointerMove={onMove(i)}
                onPointerLeave={() => setHover(null)}
                aria-haspopup="dialog"
                className={ROW}
              >
                <span className={NUM}>{num(cases.length + i + 1)}</span>
                <span className={TITLE}>{p.name}</span>
                <span className={TEXT}>
                  <span className="mt-2 block max-w-[62ch] text-[16px] text-muted md:mt-3 md:text-[18px]">{p.line}</span>
                  {p.label && <span className="label mt-2 block text-muted">{p.label}</span>}
                </span>
                <span
                  data-thumb
                  className={`${THUMB} bg-card transition-opacity duration-[160ms] ${hover === i && open === null ? "md:opacity-0" : ""}`}
                >
                  <Image src={p.shot} alt="" fill sizes="136px" className="object-cover object-top" />
                </span>
                {/* The preview grows out of this row's thumbnail slot; the text column stops short of it. */}
                {hover === i && open === null && (
                  <span
                    aria-hidden
                    className="work-preview pointer-events-none absolute top-1/2 right-7 z-10 hidden aspect-[16/10] w-[280px] -translate-y-1/2 -rotate-2 overflow-hidden border border-line bg-card shadow-[0_18px_40px_-14px_rgba(14,42,71,0.35)] md:block"
                  >
                    <Image src={p.shot} alt="" fill sizes="280px" className="object-cover object-top" />
                  </span>
                )}
              </a>
            </li>
          ))}
        </ol>
      </div>

      <Viewer index={open} onIndex={onIndex} onClose={close} vtName={VT} />
    </section>
  );
}

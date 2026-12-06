"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { projects } from "@/lib/content";
import Viewer from "./Viewer";

const VT = "work-shot";

export default function Work() {
  const [open, setOpen] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const returnTo = useRef<number | null>(null);
  const pushed = useRef(false);

  // The hovered row's screenshot follows a fine pointer. Transform only.
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !floatRef.current) return;
    floatRef.current.style.transform = `translate3d(${e.clientX + 28}px, ${e.clientY - 150}px, 0) rotate(-3deg)`;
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
    returnTo.current = i;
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
        returnTo.current = i;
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

  // Focus returns to the row that opened the viewer.
  useEffect(() => {
    if (open === null && returnTo.current !== null) {
      rowRefs.current[returnTo.current]?.focus({ preventScroll: true });
      returnTo.current = null;
    }
  }, [open]);

  return (
    <section id="work" data-section data-tone="paper" aria-labelledby="work-title" className="relative bg-paper">
      <span className="rail top-0 bottom-0" aria-hidden />
      <div className="pr-[var(--edge)] pb-[72px] pl-[var(--col)] pt-[72px] md:pb-[112px]">
        <h2 id="work-title" data-reveal className="display text-[clamp(56px,7vw,100px)]">
          Work
        </h2>

        <ol className="mt-8 border-t border-line md:mt-10" onPointerMove={move} onPointerLeave={() => setHover(null)}>
          {projects.map((p, i) => (
            <li key={p.slug} className="border-b border-line">
              <a
                ref={(el) => {
                  rowRefs.current[i] = el;
                }}
                href={`#work/${p.slug}`}
                onClick={(e) => openAt(i, e)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
                aria-haspopup="dialog"
                className="group relative grid grid-cols-[30px_1fr_72px] items-start gap-x-3 border-l-[3px] border-transparent py-6 pr-2 pl-1 transition-colors duration-[180ms] hover:border-marigold hover:bg-card focus-visible:border-marigold md:grid-cols-[80px_1fr_150px] md:gap-x-0 md:py-7 md:pr-7 md:pl-[5px]"
              >
                <span className="label col-[1/2] row-[1/3] pt-2 text-muted transition-colors duration-[180ms] group-hover:text-marigold md:pt-3">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="display col-[2/3] row-[1/2] block min-w-0 self-center text-[28px] leading-[1.05] md:self-start md:text-[clamp(32px,2.9vw,42px)]">
                  {p.name}
                </span>
                <span className="col-[2/4] row-[2/3] min-w-0 md:col-[2/3]">
                  <span className="mt-2 block max-w-[62ch] text-[16px] text-muted md:mt-3 md:text-[18px]">{p.line}</span>
                  {p.label && <span className="label mt-2 block text-muted">{p.label}</span>}
                </span>
                <span
                  data-thumb
                  className={`relative col-[3/4] row-[1/2] mt-1 block aspect-[16/10] overflow-hidden border border-line bg-card transition-opacity duration-[180ms] md:row-[1/3] md:mt-2 ${
                    hover === i ? "md:opacity-0" : ""
                  }`}
                >
                  <Image src={p.shot} alt="" fill sizes="150px" className="object-cover object-top" />
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>

      {/* Floating screenshot for the hovered row (fine pointers only). */}
      <div
        ref={floatRef}
        aria-hidden
        className={`pointer-events-none fixed top-0 left-0 z-30 hidden w-[340px] transition-opacity duration-[180ms] [@media(hover:hover)_and_(min-width:768px)]:block ${
          hover === null || open !== null ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="relative aspect-[16/10] overflow-hidden border border-line bg-card shadow-[0_18px_40px_-14px_rgba(14,42,71,0.35)]">
          {projects.map((p, i) => (
            <Image
              key={p.slug}
              src={p.shot}
              alt=""
              fill
              sizes="340px"
              className={`object-cover object-top ${hover === i ? "opacity-100" : "opacity-0"}`}
            />
          ))}
        </div>
      </div>

      <Viewer index={open} onIndex={onIndex} onClose={close} vtName={VT} />
    </section>
  );
}

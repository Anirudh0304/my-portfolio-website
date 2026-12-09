"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import type { EmblaCarouselType } from "embla-carousel";
import { projects } from "@/lib/content";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export default function Viewer({
  index,
  onIndex,
  onClose,
  vtName,
}: {
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
  vtName: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [emblaRef, embla] = useEmblaCarousel({ align: "center", containScroll: false, duration: 28 });
  const [current, setCurrent] = useState(0);
  const isOpen = index !== null;
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Map Embla's scroll progress onto the 3D neighbour transforms.
  const tween = useCallback((api: EmblaCarouselType) => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = innerWidth < 768;
    const snaps = api.scrollSnapList();
    const progress = api.scrollProgress();
    const n = snaps.length;
    // Slides are full card width, so Embla centres them exactly. Neighbours are pulled in so
    // they peek about 10vw (6vw on mobile) past the active card; cards further out fade away.
    const vw = innerWidth / 100;
    const pull = ((mobile ? 84 : 64) - (mobile ? 10.5 : 16)) * vw;
    api.slideNodes().forEach((slide, i) => {
      const diff = clamp((snaps[i] - progress) * (n - 1), -1.5, 1.5);
      const a = Math.min(Math.abs(diff), 1);
      const card = slide.firstElementChild as HTMLElement;
      const scale = 1 - 0.14 * a;
      const shift = `translateX(${-diff * pull}px)`;
      card.style.transform = reduce
        ? `${shift} scale(${scale})`
        : `${shift} translateZ(${-120 * a}px) rotateY(${-(mobile ? 12 : 22) * clamp(diff, -1, 1)}deg) scale(${scale})`;
      card.style.opacity = String((1 - 0.45 * a) * clamp((1.5 - Math.abs(diff)) / 0.5, 0, 1));
      // Neighbours tuck behind the active card.
      slide.style.zIndex = String(10 - Math.round(a * 5));
    });
  }, []);

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => {
      const i = embla.selectedScrollSnap();
      setCurrent(i);
      if (dialogRef.current?.open) onIndex(i);
    };
    tween(embla);
    embla.on("scroll", tween).on("reInit", tween).on("select", onSelect);
    return () => {
      embla.off("scroll", tween).off("reInit", tween).off("select", onSelect);
    };
  }, [embla, tween, onIndex]);

  // Open and close the native modal dialog (focus is contained while open).
  useLayoutEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (isOpen && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = "hidden";
      if (embla) {
        embla.reInit();
        embla.scrollTo(index, true);
        tween(embla);
      }
      setCurrent(index);
      // The active screenshot is the other end of the row's view transition.
      const img = d.querySelectorAll<HTMLElement>("[data-shot]")[index];
      if (img) {
        img.style.viewTransitionName = vtName;
        setTimeout(() => (img.style.viewTransitionName = ""), 700);
      }
      d.querySelector<HTMLElement>("[data-close]")?.focus();
    } else if (!isOpen && d.open) {
      d.close();
      document.documentElement.style.overflow = "";
    }
  }, [isOpen, index, embla, vtName, tween]);

  // Embla can finish initialising after a deep link already opened the dialog.
  const indexRef = useRef(index);
  useEffect(() => {
    indexRef.current = index;
  }, [index]);
  useEffect(() => {
    if (!embla || !isOpen) return;
    embla.reInit();
    if (indexRef.current !== null) embla.scrollTo(indexRef.current, true);
  }, [embla, isOpen]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      embla?.scrollNext();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      embla?.scrollPrev();
    }
  };

  // Touch: swipe down to close. Touch events, because the browser cancels pointer events
  // once it claims a vertical pan.
  const down = (e: React.TouchEvent) => {
    const t = e.touches[0];
    drag.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, id: t.identifier } : null;
  };
  const moveTouch = (e: React.TouchEvent) => {
    const s = drag.current;
    const t = e.touches[0];
    if (!s || !t || !panelRef.current) return;
    const dy = t.clientY - s.y;
    const dx = Math.abs(t.clientX - s.x);
    panelRef.current.style.transitionDuration = "0ms";
    panelRef.current.style.transform = dy > 0 && dy > dx ? `translateY(${dy * 0.6}px)` : "";
  };
  const up = (e: React.TouchEvent) => {
    const s = drag.current;
    drag.current = null;
    const t = e.changedTouches[0];
    if (!s || !t || !panelRef.current) return;
    const dy = t.clientY - s.y;
    const dx = Math.abs(t.clientX - s.x);
    panelRef.current.style.transitionDuration = "";
    panelRef.current.style.transform = "";
    if (dy > 80 && dy > dx * 1.4) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="viewer"
      aria-label="Project viewer"
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={onKey}
    >
      <div className="relative flex h-full flex-col">
        <div className="flex items-center justify-between px-5 pt-4 md:px-12 md:pt-4">
          <p className="label text-paper/80" aria-live="polite">
            {String(current + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
          </p>
          <button
            type="button"
            data-close
            onClick={onClose}
            aria-label="Close the viewer"
            className="grid h-11 w-11 place-items-center rounded-full border border-paper/40 text-paper transition-colors duration-[180ms] hover:border-paper hover:bg-paper/10"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div
          ref={panelRef}
          className="flex min-h-0 flex-1 items-center transition-transform duration-[180ms]"
          onTouchStart={down}
          onTouchMove={moveTouch}
          onTouchEnd={up}
          onTouchCancel={() => {
            drag.current = null;
            if (panelRef.current) panelRef.current.style.transform = "";
          }}
        >
          <div className="w-full touch-none overflow-hidden" ref={emblaRef}>
            <ul className="flex items-center" aria-roledescription="carousel">
              {projects.map((p, i) => (
                <li
                  key={p.slug}
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${projects.length}: ${p.name}`}
                  aria-hidden={isOpen && i !== current ? true : undefined}
                  className="relative min-w-0 flex-[0_0_84vw] [perspective:1600px] md:flex-[0_0_64vw]"
                >
                  <article className="bg-card p-4 text-navy will-change-transform md:p-[22px]">
                    <figure>
                      <div
                        data-shot
                        className="relative aspect-[16/10] max-h-[calc(100dvh-420px)] w-full overflow-hidden border border-line bg-paper md:max-h-[calc(100dvh-390px)]"
                      >
                        <Image
                          src={p.shot}
                          alt={`Screenshot of ${p.name}`}
                          fill
                          draggable={false}
                          sizes="(min-width: 768px) 64vw, 84vw"
                          className="object-cover object-top"
                        />
                      </div>
                      {p.caption && <figcaption className="label mt-2 text-muted">{p.caption}</figcaption>}
                    </figure>
                    <h3 className="display mt-3 text-[30px] md:text-[clamp(30px,2.6vw,38px)]">{p.name}</h3>
                    {p.label && <p className="label mt-1 text-muted">{p.label}</p>}
                    <p className="mt-2 max-w-[70ch] text-[16px] md:text-[18px]">{p.line}</p>
                    {p.note && <p className="mt-2 max-w-[70ch] text-[15px] text-muted">{p.note}</p>}
                    <ul className="mt-3 flex flex-wrap gap-2" aria-label="Built with">
                      {p.chips.map((c) => (
                        <li key={c} className="label border border-line px-2.5 py-1">
                          {c}
                        </li>
                      ))}
                    </ul>
                    <a
                      href={p.cta.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={isOpen && i !== current ? -1 : undefined}
                      className="ink-link mt-4 inline-flex min-h-11 items-center"
                    >
                      {p.cta.label}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </article>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="label pb-6 text-center text-paper/75">
          <span className="hidden [@media(hover:none)_and_(pointer:coarse)]:inline">Swipe</span>
          <span className="[@media(hover:none)_and_(pointer:coarse)]:hidden">Drag or use arrow keys</span>
        </p>
      </div>
    </dialog>
  );
}

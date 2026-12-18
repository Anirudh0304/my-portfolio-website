"use client";

import { useEffect, useRef, useState } from "react";
import { HERO_COVER_EVENT } from "@/lib/flight";

const NAV = [
  { id: "work", label: "Work" },
  { id: "journey", label: "Experience" },
  { id: "contact", label: "Contact" },
];
const MENU = [
  { id: "work", label: "Work" },
  { id: "journey", label: "Experience" },
  { id: "contact", label: "Contact" },
];

/** Which nav item each section belongs to. */
const OWNER: Record<string, string> = {
  work: "work",
  loop: "journey",
  journey: "journey",
  beyond: "contact",
  contact: "contact",
};

/** The line just under the header that decides the current section and the header tone. */
const LINE = 88;

type Lenis = { stop(): void; start(): void };
const lenis = () => (window as unknown as { __lenis?: Lenis }).__lenis;

function ResumeLink() {
  return (
    <a href="/resume.pdf" download="Konduri-Anirudh-Resume.pdf" className="ink-link inline-flex min-h-11 items-center text-[15px]">
      Résumé<span className="sr-only"> (PDF)</span>
    </a>
  );
}

function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <a href="#top" onClick={onClick} className="-ml-[12px] inline-flex min-h-11 min-w-11 items-center px-[12px] text-[15px] font-medium md:ml-0 md:px-0">
      <span className="md:hidden">KA</span>
      <span className="hidden md:inline">Konduri Anirudh</span>
    </a>
  );
}

export default function Header() {
  const [current, setCurrent] = useState<string | null>(null);
  const [tone, setTone] = useState<"blue" | "paper">("blue");
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  // Restart smooth scroll before a menu link's glide begins: Lenis.start() resets any scroll
  // already in flight, so starting it after the dialog's close event would cut the glide short.
  const closeMenu = () => {
    lenis()?.start();
    setMenu(false);
  };

  // Current section and header tone. An IntersectionObserver watches a 1px band at LINE, so
  // nothing reads layout on scroll. While the desktop hero is pinned its blue field recedes
  // with a clip the observer cannot see, so the flight engine reports whether it still covers
  // the header (HERO_COVER_EVENT, mirrored on the field as data-covers).
  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>("[data-section]")];
    const crossing = new Set<Element>();
    const covers = document.querySelector<HTMLElement>("[data-hero-field]")?.dataset.covers;
    let heroCovers: boolean | null = covers === undefined ? null : covers === "true";
    // A nav click owns the active state until the glide settles, so it never flickers through
    // the sections in between and is correct the moment it lands.
    let lock: string | null = null;
    let idle = 0;

    const update = () => {
      // Of the sections crossing the line, the last in document order is drawn on top.
      const el = sections.filter((s) => crossing.has(s)).at(-1);
      const cur = el ? (OWNER[el.id] ?? null) : null;
      let t: "blue" | "paper" = el?.dataset.tone === "blue" ? "blue" : "paper";
      if (heroCovers === true) t = "blue";
      // A solid paper header once the hero no longer covers it, so the Work rail does not
      // show through the wordmark while crossing the hero's edge.
      else if (heroCovers === false && t === "blue" && cur !== "contact") t = "paper";
      setCurrent(lock ?? cur);
      setTone(t);
    };

    let observer: IntersectionObserver | undefined;
    const observe = () => {
      observer?.disconnect();
      crossing.clear();
      observer = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) crossing.add(e.target);
            else crossing.delete(e.target);
          }
          update();
        },
        // A 1px band at LINE: the top inset is LINE, the bottom inset is the rest of the viewport.
        { rootMargin: `-${LINE}px 0px -${Math.max(0, innerHeight - LINE - 1)}px 0px` },
      );
      sections.forEach((s) => observer!.observe(s));
    };
    observe();

    const onCover = (e: Event) => {
      heroCovers = (e as CustomEvent<boolean | null>).detail;
      update();
    };
    const onGo = (e: Event) => {
      lock = OWNER[(e as CustomEvent<string>).detail] ?? null;
      setCurrent(lock);
    };
    // Scroll only restarts a timer (no layout reads): the lock lifts once scrolling stops.
    const onScroll = () => {
      if (!lock) return;
      clearTimeout(idle);
      idle = window.setTimeout(() => {
        lock = null;
        update();
      }, 220);
    };
    window.addEventListener(HERO_COVER_EVENT, onCover);
    window.addEventListener("nav:go", onGo);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", observe);
    return () => {
      clearTimeout(idle);
      observer?.disconnect();
      window.removeEventListener(HERO_COVER_EVENT, onCover);
      window.removeEventListener("nav:go", onGo);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", observe);
    };
  }, []);

  // Mobile menu: a native modal <dialog>. showModal() makes the page inert, keeps focus inside,
  // closes on Esc and returns focus to the Menu button; CSS stops the page scrolling underneath.
  useEffect(() => {
    const d = menuRef.current;
    if (!d) return;
    if (menu && !d.open) {
      d.showModal();
      closeRef.current?.focus();
      lenis()?.stop();
      const desktop = matchMedia("(min-width: 48rem)");
      const onResize = () => { if (desktop.matches) d.close(); };
      desktop.addEventListener("change", onResize);
      return () => desktop.removeEventListener("change", onResize);
    } else if (!menu && d.open) {
      d.close();
    }
  }, [menu]);

  return (
    <header className={`fixed inset-x-0 top-0 z-40 ${tone === "blue" ? "bg-transparent" : "bg-paper"}`}>
      <div className="relative flex h-14 items-center justify-between px-[var(--edge)] md:h-20">
        <Wordmark />
        <nav aria-label="Primary" className="hidden items-center gap-7 text-[15px] md:flex">
          {NAV.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              aria-current={current === n.id ? "location" : undefined}
              className={`inline-flex min-h-11 items-center underline-offset-[6px] transition-[text-decoration-color] duration-[180ms] hover:underline ${
                current === n.id ? "underline decoration-marigold decoration-2" : "decoration-navy"
              }`}
            >
              {n.label}
            </a>
          ))}
          <ResumeLink />
        </nav>
        <div className="flex items-center gap-4 md:hidden">
          <ResumeLink />
          <button
            type="button"
            className="-mr-[12px] min-h-11 px-[12px] text-[17px]"
            aria-expanded={menu}
            aria-controls="mobile-menu"
            onClick={() => setMenu(true)}
          >
            Menu
          </button>
        </div>
      </div>
      <dialog
        id="mobile-menu"
        ref={menuRef}
        aria-label="Menu"
        className="menu-sheet md:hidden"
        data-lenis-prevent
        onClose={() => {
          lenis()?.start();
          setMenu(false);
        }}
      >
        {/* The sheet repeats the header bar, so Close sits exactly where Menu was. */}
        <div className="flex h-14 items-center justify-between px-[var(--edge)]">
          <Wordmark onClick={closeMenu} />
          <div className="flex items-center gap-4">
            <ResumeLink />
            <button ref={closeRef} type="button" className="-mr-[12px] min-h-11 px-[12px] text-[17px]" onClick={() => setMenu(false)}>
              Close
            </button>
          </div>
        </div>
        <nav aria-label="Sections" className="px-[var(--edge)] pt-4">
          <ul className="display text-[40px] leading-none">
            {MENU.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} onClick={closeMenu} className="flex min-h-12 items-center">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </dialog>
    </header>
  );
}

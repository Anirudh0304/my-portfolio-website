"use client";

import { useEffect, useRef, useState } from "react";

const NAV = [
  { id: "work", label: "Work" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" },
];
const MENU = [
  { id: "work", label: "Work" },
  { id: "loop", label: "How I work" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" },
];

/** Which nav item each section belongs to. */
const OWNER: Record<string, string> = {
  work: "work",
  loop: "work",
  journey: "journey",
  beyond: "contact",
  contact: "contact",
};

function ResumeLink() {
  return (
    <a href="/resume.pdf" download="Konduri-Anirudh-Resume.pdf" className="ink-link inline-flex min-h-11 items-center text-[15px]">
      Résumé<span className="sr-only"> (PDF)</span>
    </a>
  );
}

export default function Header() {
  const [current, setCurrent] = useState<string | null>(null);
  const [tone, setTone] = useState<"blue" | "paper">("blue");
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // Current section and header tone, from a line just under the header. Cheap rect reads on scroll.
  useEffect(() => {
    // A nav click owns the active state until the glide settles, so it never flickers through
    // the sections in between and is correct the moment it lands.
    let lock: string | null = null;
    let idle = 0;
    const onGo = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      lock = OWNER[id] ?? null;
      setCurrent(lock);
    };
    window.addEventListener("nav:go", onGo);
    const check = () => {
      if (lock) {
        clearTimeout(idle);
        idle = window.setTimeout(() => {
          lock = null;
          check();
        }, 220);
      }
      const line = 88;
      let cur: string | null = null;
      let t: "blue" | "paper" = "paper";
      for (const el of document.querySelectorAll<HTMLElement>("[data-section]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= line && r.bottom > line) {
          cur = OWNER[el.id] ?? null;
          t = (el.dataset.tone as "blue" | "paper") ?? "paper";
        }
      }
      // The hero's blue field recedes with a clip; read its live bottom edge.
      const field = document.querySelector<HTMLElement>("[data-hero-field]");
      if (field) {
        const fr = field.getBoundingClientRect();
        const clip = getComputedStyle(field).clipPath;
        const m = /inset\(\s*0(?:px|%)?\s+0(?:px|%)?\s+([\d.]+)%/.exec(clip);
        const bottom = fr.bottom - (m ? (parseFloat(m[1]) / 100) * fr.height : 0);
        // Use a solid paper header once the hero no longer covers it. Otherwise the
        // Work rail shows through the wordmark while crossing the edge of the hero.
        const headerHeight = headerRef.current?.offsetHeight ?? line;
        if (fr.top <= 0 && bottom >= headerHeight) t = "blue";
        else if (t === "blue" && cur !== "contact") t = "paper";
      }
      setCurrent(lock ?? cur);
      setTone(t);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      clearTimeout(idle);
      window.removeEventListener("nav:go", onGo);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  // Mobile menu: a full-height sheet. Focus stays inside the header while it is open, Esc closes
  // it, the page underneath does not scroll, and focus goes back to the Menu button.
  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    if (!menu) {
      if (wasOpen.current) {
        wasOpen.current = false;
        document.documentElement.style.overflow = "";
        lenis?.start();
        menuBtn.current?.focus({ preventScroll: true });
      }
      return;
    }
    wasOpen.current = true;
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();
    menuRef.current?.querySelector("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return setMenu(false);
      if (e.key !== "Tab" || !headerRef.current) return;
      const f = [...headerRef.current.querySelectorAll<HTMLElement>("a[href], button")].filter((el) => el.offsetParent);
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-40 ${
        tone === "blue" && !menu ? "bg-transparent" : "bg-paper"
      }`}
    >
      <div className="relative z-[60] flex h-14 items-center justify-between px-[var(--edge)] md:h-20">
        <a href="#top" className="-ml-3 inline-flex min-h-11 min-w-11 items-center px-3 text-[15px] font-medium md:ml-0 md:px-0">
          <span className="md:hidden">KA</span>
          <span className="hidden md:inline">Konduri Anirudh</span>
        </a>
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
            ref={menuBtn}
            type="button"
            className="-mr-3 min-h-11 px-3 text-[17px]"
            aria-expanded={menu}
            aria-controls="mobile-menu"
            onClick={() => setMenu((m) => !m)}
          >
            {menu ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      <div
        id="mobile-menu"
        ref={menuRef}
        inert={!menu}
        className={`fixed inset-0 z-50 bg-paper px-[var(--edge)] pt-[72px] transition-[translate,visibility] duration-[220ms] ease-out md:hidden ${
          menu ? "visible translate-y-0" : "invisible -translate-y-full"
        }`}
      >
        <ul className="display text-[40px] leading-none">
          {MENU.map((n) => (
            <li key={n.id}>
              <a href={`#${n.id}`} onClick={() => setMenu(false)} className="flex min-h-12 items-center">
                {n.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}

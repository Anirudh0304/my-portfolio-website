"use client";

import { useEffect, useRef, useState } from "react";

const NAV = [
  { id: "work", label: "Work" },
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

export default function Header() {
  const [current, setCurrent] = useState<string | null>(null);
  const [tone, setTone] = useState<"blue" | "paper">("blue");
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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
      document.querySelectorAll<HTMLElement>("[data-section]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= line && r.bottom > line) {
          cur = OWNER[el.id] ?? null;
          t = (el.dataset.tone as "blue" | "paper") ?? "paper";
        }
      });
      // The hero's blue field recedes with a clip; read its live bottom edge.
      const field = document.querySelector<HTMLElement>("[data-hero-field]");
      if (field) {
        const fr = field.getBoundingClientRect();
        const clip = getComputedStyle(field).clipPath;
        const m = /inset\(\s*0(?:px|%)?\s+0(?:px|%)?\s+([\d.]+)%/.exec(clip);
        const bottom = fr.bottom - (m ? (parseFloat(m[1]) / 100) * fr.height : 0);
        if (bottom > line / 2) t = "blue";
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

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    menuRef.current?.querySelector("a")?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-[180ms] ${
        tone === "blue" ? "bg-transparent" : "bg-paper"
      }`}
    >
      <div className="flex h-14 items-center justify-between px-[var(--edge)] md:h-20">
        <a href="#top" className="text-[15px] font-medium md:text-[15px]">
          <span className="md:hidden">KA</span>
          <span className="hidden md:inline">Konduri Anirudh</span>
        </a>
        <nav aria-label="Primary" className="hidden items-center gap-7 text-[15px] md:flex">
          {NAV.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              aria-current={current === n.id ? "location" : undefined}
              className={`underline-offset-[6px] transition-[text-decoration-color] duration-[180ms] hover:underline ${
                current === n.id ? "underline decoration-marigold decoration-2" : "decoration-navy"
              }`}
            >
              {n.label}
            </a>
          ))}
        </nav>
        <button
          type="button"
          className="-mr-3 min-h-11 px-3 text-[17px] md:hidden"
          aria-expanded={menu}
          aria-controls="mobile-menu"
          onClick={() => setMenu((m) => !m)}
        >
          {menu ? "Close" : "Menu"}
        </button>
      </div>
      {menu && (
        <div id="mobile-menu" ref={menuRef} className="border-t border-line bg-paper px-[var(--edge)] pb-6 md:hidden">
          <ul className="display text-[44px]">
            {NAV.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} onClick={() => setMenu(false)} className="flex min-h-14 items-center">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}

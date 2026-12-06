"use client";

import { useEffect, useState } from "react";
import { stages, type Stage } from "@/lib/content";
import { LOOP, LOOP_EVENT, stopAngle } from "@/lib/flight";
import CaseDialog from "./CaseDialog";

const rad = (d: number) => (d * Math.PI) / 180;
const C = 2 * Math.PI * LOOP.r;
// Circle path that starts at Discover and runs clockwise, so a dash offset draws the travelled arc.
const CIRCLE = `M ${LOOP.cx} ${LOOP.cy - LOOP.r} A ${LOOP.r} ${LOOP.r} 0 1 1 ${LOOP.cx} ${LOOP.cy + LOOP.r} A ${LOOP.r} ${LOOP.r} 0 1 1 ${LOOP.cx} ${LOOP.cy - LOOP.r}`;

function StageText({ s, i, onCase, inList }: { s: Stage; i: number; onCase: (s: Stage) => void; inList?: boolean }) {
  return (
    <>
      {inList ? (
        <p className="label text-muted">{s.sub}</p>
      ) : (
        <>
          <p className="label text-muted">
            {String(i + 1).padStart(2, "0")} / {String(stages.length).padStart(2, "0")}
          </p>
          <p className="label mt-3">
            {s.name} · {s.sub}
          </p>
        </>
      )}
      <h3 className="display mt-4 text-[34px] leading-[1.06] md:max-w-[460px] md:text-[42px]" style={{ textWrap: "wrap" }}>{s.headline}</h3>
      <p className="mt-4 text-[16px] md:text-[18px]">{s.sentence}</p>
      {s.case ? (
        <button
          type="button"
          onClick={() => onCase(s)}
          aria-haspopup="dialog"
          className="ink-link mt-3 inline-flex min-h-11 items-center text-left text-[16px] md:text-[17px]"
        >
          Read the case: {s.caseTitle}
        </button>
      ) : (
        <p className="mt-4 text-[16px] text-muted">{s.note}</p>
      )}
      {i === stages.length - 1 && (
        <p className="mt-5 text-[16px] text-muted">
          What ships feeds the next round of discovery.{" "}
          <a href="#loop" className="ink-link text-navy">
            Back to Discover
          </a>
        </p>
      )}
    </>
  );
}

export default function HowIWork() {
  const [active, setActive] = useState(0);
  const [openCase, setOpenCase] = useState<Stage | null>(null);

  // The flight engine announces which stop the plane has reached.
  useEffect(() => {
    const on = (e: Event) => setActive((e as CustomEvent<number>).detail);
    window.addEventListener(LOOP_EVENT, on);
    return () => window.removeEventListener(LOOP_EVENT, on);
  }, []);

  const travelled = (active * 72) / 360;

  return (
    <section id="loop" data-section data-tone="paper" aria-label="How I work" className="relative bg-paper">
      {/* Pinned stage: desktop with motion. */}
      <div data-loop-stage className="loop-stage relative h-screen overflow-hidden">
        <span className="rail top-0 h-[calc(var(--oy,0px)+160px*var(--s,1))]" aria-hidden />
        <span className="rail bottom-0 top-[calc(var(--oy,0px)+815px*var(--s,1))]" aria-hidden />
        <div
          className="absolute top-1/2 left-1/2 h-[900px] w-[1440px]"
          style={{ transform: "translate(-50%, -50%) scale(var(--s, 1))" }}
        >
          <h2 data-reveal className="display absolute top-[64px] left-[200px] text-[100px]">
            How I work
          </h2>

          <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 1440 900" aria-hidden>
            <path d={CIRCLE} fill="none" stroke="var(--navy)" strokeWidth="2" strokeDasharray="8 8" opacity="0.9" />
            <path
              d={CIRCLE}
              fill="none"
              stroke="var(--navy)"
              strokeWidth="2"
              strokeDasharray={`${C} ${C}`}
              style={{ strokeDashoffset: C * (1 - travelled), transition: "stroke-dashoffset 400ms var(--ease)" }}
            />
            {stages.map((s, i) => {
              const a = rad(stopAngle(i));
              const x = LOOP.cx + LOOP.r * Math.cos(a);
              const y = LOOP.cy + LOOP.r * Math.sin(a);
              const on = i === active;
              return (
                <circle
                  key={s.id}
                  cx={x}
                  cy={y}
                  r={on ? 7 : 4}
                  fill={on ? "var(--marigold)" : "var(--navy)"}
                  opacity={on || i < active ? 1 : 0.6}
                  style={{ transition: "r 180ms var(--ease), fill 180ms var(--ease)" }}
                />
              );
            })}
          </svg>

          <ol aria-label="Stages">
            {stages.map((s, i) => {
              const a = rad(stopAngle(i));
              const d = LOOP.r + 30;
              const state = i === active ? "text-navy" : i < active ? "text-navy/60" : "text-muted/50";
              return (
                <li
                  key={s.id}
                  aria-current={i === active ? "step" : undefined}
                  className={`display absolute text-[34px] whitespace-nowrap transition-colors duration-[180ms] ${state}`}
                  style={{
                    left: LOOP.cx + d * Math.cos(a),
                    top: LOOP.cy + d * Math.sin(a),
                    transform: `translate(${-50 + 50 * Math.cos(a)}%, ${-50 + 50 * Math.sin(a)}%)`,
                  }}
                >
                  {s.name}
                </li>
              );
            })}
          </ol>

          <div className="absolute top-[500px] left-[840px] grid w-[560px] -translate-y-1/2">
            {stages.map((s, i) => (
              <div
                key={s.id}
                aria-hidden={i !== active}
                inert={i !== active}
                className={`[grid-area:1/1] transition-opacity duration-[180ms] ${
                  i === active ? "visible opacity-100" : "invisible opacity-0"
                }`}
              >
                <StageText s={s} i={i} onCase={setOpenCase} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* List: mobile, reduced motion, and no JS. */}
      <div className="loop-flow relative">
        <span className="rail top-0 bottom-0" aria-hidden />
        <div className="pt-[72px] pr-[var(--edge)] pb-[72px] pl-[var(--col)]">
          <h2 data-reveal className="display text-[clamp(56px,7vw,100px)]">
            How I work
          </h2>
          <div className="mt-8 md:mt-12 md:grid md:grid-cols-[minmax(0,520px)_minmax(0,1fr)] md:gap-16">
            <svg className="loop-static hidden w-full self-start md:block" viewBox="70 180 800 640" aria-hidden>
              <path d={CIRCLE} fill="none" stroke="var(--navy)" strokeWidth="2" />
              {stages.map((s, i) => {
                const a = rad(stopAngle(i));
                const d = LOOP.r + 34;
                const anchor = Math.cos(a) > 0.3 ? "start" : Math.cos(a) < -0.3 ? "end" : "middle";
                return (
                  <g key={s.id}>
                    <circle cx={LOOP.cx + LOOP.r * Math.cos(a)} cy={LOOP.cy + LOOP.r * Math.sin(a)} r="5" fill="var(--navy)" />
                    <text
                      x={LOOP.cx + d * Math.cos(a)}
                      y={LOOP.cy + d * Math.sin(a) + 10}
                      textAnchor={anchor}
                      className="display"
                      fontSize="32"
                      fill="var(--navy)"
                    >
                      {s.name}
                    </text>
                  </g>
                );
              })}
            </svg>
            <ol>
              {stages.map((s, i) => (
                <li
                  key={s.id}
                  data-stop
                  className={`relative pb-12 transition-colors duration-[180ms] last:pb-0 ${
                    i === active ? "opacity-100" : "loop-dim"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`absolute top-[10px] left-[calc(var(--rail-x)-var(--col)-7px)] h-[14px] w-[14px] rounded-full border-2 border-navy transition-colors duration-[180ms] md:hidden ${
                      i === active ? "border-marigold bg-marigold" : "bg-paper"
                    }`}
                  />
                  <p className="display text-[34px] leading-none">{s.name}</p>
                  <div className="mt-2">
                    <StageText s={s} i={i} onCase={setOpenCase} inList />
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <CaseDialog stage={openCase} onClose={() => setOpenCase(null)} />
    </section>
  );
}

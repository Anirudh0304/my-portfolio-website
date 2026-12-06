"use client";

import { useEffect, useState } from "react";
import { cases, openCase, stages, type Stage } from "@/lib/content";
import { LOOP, LOOP_EVENT, LOOP_VB, stopAngle } from "@/lib/flight";

const rad = (d: number) => (d * Math.PI) / 180;
const C = 2 * Math.PI * LOOP.r;
// Circle path that starts at Discover and runs clockwise, so a dash offset draws the travelled arc.
const CIRCLE = `M ${LOOP.cx} ${LOOP.cy - LOOP.r} A ${LOOP.r} ${LOOP.r} 0 1 1 ${LOOP.cx} ${LOOP.cy + LOOP.r} A ${LOOP.r} ${LOOP.r} 0 1 1 ${LOOP.cx} ${LOOP.cy - LOOP.r}`;
const LABEL_GAP = 46; // labels sit this far outside the circle, clear of the plane
const num = (n: number) => String(n).padStart(2, "0");

/** The circle's stage labels, in artboard units. */
function labelAt(i: number) {
  const a = rad(stopAngle(i));
  const d = LOOP.r + LABEL_GAP;
  return {
    x: LOOP.cx + d * Math.cos(a),
    y: LOOP.cy + d * Math.sin(a) + 10,
    anchor: Math.cos(a) > 0.3 ? "start" : Math.cos(a) < -0.3 ? "end" : "middle",
  } as const;
}

function StageText({ s, i, inList }: { s: Stage; i: number; inList?: boolean }) {
  const c = s.caseSlug ? cases.find((x) => x.slug === s.caseSlug) : undefined;
  return (
    <>
      {inList ? (
        <p className="label text-muted">{s.sub}</p>
      ) : (
        <>
          <p className="label text-muted">
            {num(i + 1)} / {num(stages.length)}
          </p>
          <p className="label mt-3">
            {s.name} · {s.sub}
          </p>
        </>
      )}
      <h3 className="display mt-4 text-[34px] leading-[1.06] md:max-w-[460px] md:text-[42px]" style={{ textWrap: "wrap" }}>
        {s.headline}
      </h3>
      <p className="mt-4 text-[16px] md:text-[18px]">{s.sentence}</p>
      {c ? (
        <button
          type="button"
          onClick={(e) => openCase(c.slug, e.currentTarget)}
          aria-haspopup="dialog"
          className="ink-link mt-3 inline-flex min-h-11 items-center text-left text-[16px] md:text-[17px]"
        >
          Read the case: {c.title}
        </button>
      ) : (
        <p className="mt-4 text-[16px] text-muted">{s.note}</p>
      )}
      {i === stages.length - 1 && (
        <p className="mt-3 text-[16px] text-muted">
          What ships feeds the next round of discovery.{" "}
          <a href="#loop" className="ink-link inline-flex min-h-11 items-center text-navy">
            Back to Discover
          </a>
        </p>
      )}
    </>
  );
}

export default function HowIWork() {
  const [active, setActive] = useState(0);

  // The flight engine announces which stop the plane has reached.
  useEffect(() => {
    const on = (e: Event) => setActive((e as CustomEvent<number>).detail);
    window.addEventListener(LOOP_EVENT, on);
    return () => window.removeEventListener(LOOP_EVENT, on);
  }, []);

  const travelled = (active * 72) / 360;

  return (
    <section id="loop" data-section data-tone="paper" aria-label="How I work" className="relative bg-paper">
      <span className="rail top-0 bottom-0" aria-hidden />

      {/* Wide screens with motion: the circle stays put while the stages scroll past it. */}
      <div className="loop-stage pt-[72px] pr-[var(--edge)] pb-[112px] pl-[var(--col)]">
        <h2 data-reveal className="display text-[100px]">
          How I work
        </h2>
        <div className="grid grid-cols-[minmax(0,1fr)_480px] gap-10">
          <div>
            <div className="sticky" style={{ top: "calc(50vh - 300px)" }}>
              <svg
                data-loop-circle
                className="block w-full overflow-visible"
                viewBox={`${LOOP_VB.x} ${LOOP_VB.y} ${LOOP_VB.w} ${LOOP_VB.h}`}
                aria-hidden
              >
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
                  const on = i === active;
                  const l = labelAt(i);
                  return (
                    <g key={s.id}>
                      <circle
                        cx={LOOP.cx + LOOP.r * Math.cos(a)}
                        cy={LOOP.cy + LOOP.r * Math.sin(a)}
                        r={on ? 7 : 4}
                        fill={on ? "var(--marigold)" : "var(--navy)"}
                        style={{ transition: "r 180ms var(--ease), fill 180ms var(--ease)" }}
                      />
                      {/* Active navy; done navy at 70%; upcoming muted at full strength (4.57:1). */}
                      <text
                        x={l.x}
                        y={l.y}
                        textAnchor={l.anchor}
                        className="display"
                        fontSize="34"
                        fill={i <= active ? "var(--navy)" : "var(--muted)"}
                        fillOpacity={i < active ? 0.7 : 1}
                        style={{ transition: "fill 180ms var(--ease), fill-opacity 180ms var(--ease)" }}
                      >
                        {s.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
          <ol aria-label="Stages">
            {stages.map((s, i) => (
              <li
                key={s.id}
                data-loop-block
                aria-current={i === active ? "step" : undefined}
                className="flex min-h-[60vh] flex-col justify-center"
              >
                <StageText s={s} i={i} />
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* List: under 1280px, mobile, reduced motion, and no JS. */}
      <div className="loop-flow relative">
        <div className="pt-[72px] pr-[var(--edge)] pb-[72px] pl-[var(--col)]">
          <h2 data-reveal className="display text-[clamp(56px,7vw,100px)]">
            How I work
          </h2>
          <div className="loop-grid mt-8 md:mt-12">
            {/* Static circle: only where nothing moves (reduced motion, no JS). */}
            <svg className="loop-static w-full self-start" viewBox="70 180 830 640" aria-hidden>
              <path d={CIRCLE} fill="none" stroke="var(--navy)" strokeWidth="2" />
              {stages.map((s, i) => {
                const a = rad(stopAngle(i));
                const l = labelAt(i);
                return (
                  <g key={s.id}>
                    <circle cx={LOOP.cx + LOOP.r * Math.cos(a)} cy={LOOP.cy + LOOP.r * Math.sin(a)} r="5" fill="var(--navy)" />
                    <text x={l.x} y={l.y} textAnchor={l.anchor} className="display" fontSize="32" fill="var(--navy)">
                      {s.name}
                    </text>
                  </g>
                );
              })}
            </svg>
            <ol>
              {stages.map((s, i) => (
                <li key={s.id} data-stop aria-current={i === active ? "step" : undefined} className="relative pb-12 last:pb-0">
                  {/* Progress is the marigold dot and the plane; the text stays at full contrast. */}
                  <span
                    aria-hidden
                    className={`loop-dot absolute top-[10px] left-[calc(var(--rail-x)-var(--col)-7px)] h-[14px] w-[14px] rounded-full border-2 transition-colors duration-[180ms] ${
                      i === active ? "border-marigold bg-marigold" : "border-navy bg-paper"
                    }`}
                  />
                  <p className="display text-[34px] leading-none">{s.name}</p>
                  <div className="mt-2">
                    <StageText s={s} i={i} inList />
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

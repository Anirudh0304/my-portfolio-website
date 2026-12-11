"use client";

import { useEffect, useRef } from "react";

// The handoff is only relevant to the next case opened in this tab.
let departure: { path: string; time: number } | undefined;

export function markCaseDeparture(path: string) {
  departure = { path, time: performance.now() };
}

export default function CaseFlightTrail({ path }: { path: string }) {
  const trail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lastDeparture = departure;
    departure = undefined;
    const line = trail.current;
    if (!line || lastDeparture?.path !== path || performance.now() - lastDeparture.time > 2000) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const motion = line.animate(
      [{ transform: "scaleX(0.15)", opacity: 0.35 }, { transform: "scaleX(1)", opacity: 1 }],
      { duration: 200, easing: getComputedStyle(line).getPropertyValue("--ease").trim() },
    );
    return () => motion.cancel();
  }, [path]);

  return <div ref={trail} aria-hidden className="mb-4 w-20 origin-left border-t border-dashed border-muted md:mb-5 md:w-28" />;
}

"use client";

import { useEffect, useRef, useState } from "react";

type Choice = "compare" | "hold";
type Phase = "missing" | "complete";

// These values mirror the published demo's incomplete and complete CSV sample pairs.
const days = [
  { date: "Oct 1", analytics: 18, ads: 18 },
  { date: "Oct 2", analytics: 17, ads: 18 },
  { date: "Oct 3", analytics: 21, ads: 19 },
];
const choices: { value: Choice; label: string }[] = [
  { value: "compare", label: "Compare the totals" },
  { value: "hold", label: "Hold the comparison" },
];
const analyticsTotal = days.reduce((total, day) => total + day.analytics, 0);
const adsTotal = days.reduce((total, day) => total + day.ads, 0);

export default function ConversionTriageWalkthrough() {
  const [phase, setPhase] = useState<Phase>("missing");
  const [choice, setChoice] = useState<Choice | null>(null);
  const prompt = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);
  const complete = phase === "complete";

  useEffect(() => {
    if (!moveFocus.current) return;
    prompt.current?.focus();
    moveFocus.current = false;
  }, [phase]);

  function changeReport() {
    moveFocus.current = true;
    setPhase(complete ? "missing" : "complete");
    setChoice(null);
  }

  return (
    <div className="mt-6 border-y border-line bg-blue/45 px-4 py-5 sm:px-6 sm:py-7">
      <p className="max-w-[65ch] text-[16px]">Both reports are mapped to completed purchases over October 1–3. They use the same declared timing and attribution settings.</p>
      <h3 ref={prompt} tabIndex={-1} id="conversion-triage-prompt" className="display mt-5 text-[30px]">
        {complete ? "The missing day has been restored. Can you compare now?" : "Can you compare these totals?"}
      </h3>
      <table className="mt-4 w-full border-collapse text-[15px] tabular-nums sm:text-[16px]">
        <caption className="sr-only">Daily conversions from the {complete ? "complete" : "incomplete"} report pair</caption>
        <thead className="border-b border-muted">
          <tr>
            <th scope="col" className="py-2 text-left font-medium">Day</th>
            <th scope="col" className="px-1 py-2 text-right font-medium">Analytics</th>
            <th scope="col" className="py-2 pl-1 text-right font-medium">Ads</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line border-b border-line">
          {days.map((day, i) => (
            <tr key={day.date}>
              <th scope="row" className="py-2 text-left font-normal">{day.date}</th>
              <td className="px-1 py-2 text-right">{day.analytics}</td>
              <td className={`py-2 pl-1 text-right ${i === 1 && complete ? "restored-ads-cell" : ""}`}>
                {i === 1 && !complete ? <strong>Missing row</strong> : <span className="relative">{day.ads}</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div role="group" aria-labelledby="conversion-triage-prompt" className="mt-4 flex flex-wrap gap-3">
        {choices.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-disabled={choice !== null}
            onClick={() => { if (choice === null) setChoice(value); }}
            className={`min-h-11 border border-navy px-4 py-2 text-left text-[16px] font-medium ${choice === value ? "bg-navy text-white" : "hover:bg-navy hover:text-white aria-disabled:hover:bg-transparent aria-disabled:hover:text-navy"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div role="status" aria-atomic="true">
        {choice && (
          <div className="mt-5 border-t border-dashed border-muted pt-4 text-[16px]">
            {complete ? (
              <>
                <p><strong>{choice === "compare" ? "Correct. Compare the totals." : "You can compare the totals now."}</strong> Both reports cover all three days. Analytics shows {analyticsTotal} and Ads shows {adsTotal}, a gap of {analyticsTotal - adsTotal}.</p>
                <p className="mt-2">The gap tells you what to investigate. To explain it, verify event collection and counting in the source systems.</p>
              </>
            ) : (
              <>
                <p><strong>{choice === "hold" ? "Correct. Hold the comparison." : "Hold the comparison for now."}</strong> Analytics has three daily rows and Ads has two. Adding the two Ads rows gives 37, a partial sum that would overstate the gap if you treated it as a three-day total.</p>
                <p className="mt-2">A reported zero would count as a day of data. Here, there’s no row. Check the original export for October 2 before calculating a gap.</p>
              </>
            )}
          </div>
        )}
      </div>
      {choice && (
        <button type="button" onClick={changeReport} className="ink-link mt-2 min-h-11 text-left text-[16px]">
          {complete ? "Start over" : "Review the corrected export"}
        </button>
      )}
      <noscript>
        <p className="mt-4 text-[16px]">Hold the comparison when the October 2 row is missing. Once the corrected export records 18 for that day, the complete totals are 56 and 55.</p>
      </noscript>
    </div>
  );
}

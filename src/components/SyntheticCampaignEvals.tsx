"use client";

import { useState } from "react";
import { describeOutcome, runSyntheticCampaignEvals } from "@/lib/synthetic-campaign-evals";

export default function SyntheticCampaignEvals() {
  const [results, setResults] = useState<ReturnType<typeof runSyntheticCampaignEvals> | null>(null);

  return (
    <div className="mt-5 border-y border-line bg-blue/45 px-4 py-5 sm:px-6">
      <button type="button" onClick={() => setResults(runSyntheticCampaignEvals())} className="min-h-11 bg-navy px-4 text-[16px] text-white hover:bg-[#1b3a5c]">
        {results ? "Run again" : "Run both versions"}
      </button>
      <div role="status" className="mt-3 text-[16px] font-medium">
        {results && (
          <p>Before: {results.filter((row) => row.beforePass).length} of {results.length} passed. After: {results.filter((row) => row.afterPass).length} of {results.length} passed.</p>
        )}
      </div>
      {results && <a href="#evaluation-notes" className="ink-link inline-flex min-h-11 items-center text-[16px]">Read how I evaluated decisions at Revspot</a>}
      {results && (
        <ol aria-label="Evaluation results" className="mt-4 divide-y divide-line border-y border-line">
          {results.map((row) => (
            <li key={row.name} className="py-4 text-[16px]">
              <h3 className="text-[18px] font-medium">{row.name}</h3>
              <p className="mt-1">Candidates: {row.input.candidates.join(", ") || "None"} · Requested ID: {row.input.requestedId ?? "None"}</p>
              <dl className="mt-3 grid gap-2 sm:grid-cols-3">
                <div><dt className="font-medium">Expected</dt><dd>{describeOutcome(row.expected)}</dd></div>
                <div><dt className="font-medium">Before</dt><dd>{row.beforePass ? "Pass" : "Fail"} · {describeOutcome(row.before)}</dd></div>
                <div><dt className="font-medium">After</dt><dd>{row.afterPass ? "Pass" : "Fail"} · {describeOutcome(row.after)}</dd></div>
              </dl>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

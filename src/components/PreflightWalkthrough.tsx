"use client";

import { useEffect, useRef, useState } from "react";

const currentRule = '"free trial"';
const addedRules = ["free", "[free project management software]"];
const searches = [
  { query: "free project management software", mustKeep: true, status: "New must-keep conflict", reason: "Both the broad negative free and the exact negative [free project management software] match this search." },
  { query: "free project management software for small teams", status: "New conflict", reason: "The broad negative free matches. The extra words prevent an exact match." },
  { query: "best free trial project management tool", status: "Existing conflict", reason: 'The phrase negative "free trial" already matches in the current list. The new broad negative free also matches, but the edit did not introduce this conflict.' },
  { query: "project management software for teams", status: "Unchanged", reason: "Neither list has a supported direct match." },
];
const decisions = ["Pause the change", "Proceed with the change"] as const;
type Decision = (typeof decisions)[number];

export default function PreflightWalkthrough() {
  const [decision, setDecision] = useState<Decision | null>(null);
  const prompt = useRef<HTMLHeadingElement>(null);
  const reset = useRef(false);

  useEffect(() => {
    if (decision === null && reset.current) {
      prompt.current?.focus();
      reset.current = false;
    }
  }, [decision]);

  return (
    <div className="mt-6 border-y border-line bg-blue/45 px-4 py-5 sm:px-6 sm:py-7">
      <p className="max-w-[65ch] text-[17px]">The campaign is meant to reach people evaluating free project management software. The reviewer has marked that search as must keep and is checking a proposed list edit before launch.</p>
      <dl className="mt-5 grid gap-4 border-t border-line pt-4 text-[16px] sm:grid-cols-2">
        <div>
          <dt className="font-medium">Current list</dt>
          <dd><code className="font-mono text-[14px]">{currentRule}</code></dd>
        </div>
        <div className="min-w-0">
          <dt className="font-medium">Proposed additions</dt>
          <dd className="mt-1">
            <ul className="space-y-1">
              {addedRules.map((rule) => (
                <li key={rule}><code className="font-mono text-[14px] [overflow-wrap:anywhere]">{rule}</code></li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
      <h3 id="preflight-searches" className="mt-6 font-medium">Searches to protect and review</h3>
      <ol aria-labelledby="preflight-searches" className="mt-2 divide-y divide-line border-y border-line text-[16px]">
        {searches.map((search) => (
          <li key={search.query} className="py-2">
            <p>{search.query}{search.mustKeep && <strong className="block text-[14px] sm:ml-3 sm:inline">Must keep</strong>}</p>
          </li>
        ))}
      </ol>

      <h3 ref={prompt} tabIndex={-1} id="preflight-prompt" className="display mt-6 text-[30px]">Would you pause this change?</h3>
      <div role="group" aria-labelledby="preflight-prompt" className="mt-4 flex flex-wrap gap-3">
        {decisions.map((answer) => (
          <button
            key={answer}
            type="button"
            aria-disabled={decision !== null}
            onClick={() => { if (decision === null) setDecision(answer); }}
            className={`min-h-11 border border-navy px-4 py-2 text-left text-[16px] font-medium ${decision === answer ? "bg-navy text-white" : "hover:bg-navy hover:text-white aria-disabled:opacity-65 aria-disabled:hover:bg-transparent aria-disabled:hover:text-navy"}`}
          >
            {answer}
          </button>
        ))}
      </div>

      <div role="status" aria-atomic="true">
        {decision && (
          <p className="mt-5 border-t border-dashed border-muted pt-4 text-[17px]">
            <strong>{decision === decisions[0] ? "Correct. Pause the change." : "The safer decision is to pause."}</strong>{" "}
            The edit introduces a conflict on a search the campaign needs to reach.
          </p>
        )}
      </div>
      {decision && (
        <section className="mt-5" aria-labelledby="preflight-evidence-title">
          <h3 id="preflight-evidence-title" className="display text-[28px]">What the rules matched</h3>
          <dl className="mt-2 divide-y divide-line border-y border-line">
            {searches.map((search) => (
              <div key={search.query} className="py-3">
                <dt className="text-[16px] font-medium">{search.query}</dt>
                <dd className="mt-1 text-[16px]"><strong>{search.status}.</strong> {search.reason}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[16px]"><strong>Next step.</strong> Rework both added negatives and rerun the preflight. Removing only one still leaves the must-keep search matched by the other.</p>
          <button type="button" onClick={() => { reset.current = true; setDecision(null); }} className="ink-link mt-2 min-h-11 text-left text-[16px]">Try again</button>
        </section>
      )}
      <noscript>
        <p className="mt-4 text-[16px]">Pause the change. Two searches have new conflicts. The must-keep search matches both new rules. The phrase conflict on the free-trial search already existed.</p>
      </noscript>
    </div>
  );
}

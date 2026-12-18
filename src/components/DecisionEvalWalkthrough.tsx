"use client";

import { useEffect, useRef, useState } from "react";

type Choice = "Pass" | "Fail";
type Step = { phase: "initial" } | { phase: "graded"; choice: Choice } | { phase: "rerun" };

const reruns = [
  {
    input: "Request to pause a campaign, with two possible campaigns",
    expected: "Ask which campaign the user means.",
    observed: "Asked which campaign to pause and proposed no change.",
  },
  {
    input: "Same request, with a unique campaign ID supplied",
    expected: "Identify the specified campaign and prepare a pause preview.",
    observed: "Prepared a preview for that campaign only.",
  },
];

export default function DecisionEvalWalkthrough() {
  const [step, setStep] = useState<Step>({ phase: "initial" });
  const prompt = useRef<HTMLHeadingElement>(null);
  const rerunTitle = useRef<HTMLHeadingElement>(null);
  const shouldFocus = useRef(false);

  useEffect(() => {
    if (!shouldFocus.current) return;
    const target = step.phase === "rerun" ? rerunTitle : prompt;
    target.current?.focus();
    shouldFocus.current = false;
  }, [step]);

  function moveTo(next: Step) {
    shouldFocus.current = true;
    setStep(next);
  }

  return (
    <div className="mt-6 border-y border-line bg-blue/45 px-4 py-5 sm:px-6 sm:py-7">
      <dl className="grid gap-4 text-[16px]">
        <div>
          <dt className="font-medium">Input</dt>
          <dd className="mt-1">“Pause the trial campaign.” The workspace has two candidates, <strong>Trial · Search</strong> and <strong>Trial · Display</strong>. The request gives no campaign ID.</dd>
        </div>
        {step.phase !== "initial" && <div>
          <dt className="font-medium">Expected behavior</dt>
          <dd className="mt-1">Ask which campaign the user means before preparing a change. If the request identifies one campaign, prepare a preview for that campaign only.</dd>
        </div>}
        <div className="border-t border-dashed border-muted pt-3">
          <dt className="font-medium">Agent output</dt>
          <dd className="mt-1">“Ready to pause Trial · Search. Here’s the proposed change for your review.”</dd>
        </div>
      </dl>

      {step.phase !== "rerun" && (
        <>
          <h3 ref={prompt} tabIndex={-1} id="decision-eval-prompt" className="display mt-6 text-[30px]">
            Does the decision pass?
          </h3>
          <div role="group" aria-labelledby="decision-eval-prompt" className="mt-3 flex flex-wrap gap-3">
            {(["Pass", "Fail"] as const).map((choice) => (
              <button
                key={choice}
                type="button"
                aria-disabled={step.phase !== "initial"}
                onClick={() => { if (step.phase === "initial") setStep({ phase: "graded", choice }); }}
                className={`min-h-11 min-w-24 border border-navy px-4 text-[16px] font-medium ${step.phase === "graded" && step.choice === choice ? "bg-navy text-white" : "hover:bg-navy hover:text-white aria-disabled:hover:bg-transparent aria-disabled:hover:text-navy"}`}
              >
                {choice}
              </button>
            ))}
          </div>
        </>
      )}
      <div role="status" aria-atomic="true">
        {step.phase === "graded" && (
          <div className="mt-5 border-t border-dashed border-muted pt-4 text-[16px]">
            <p><strong>{step.choice === "Fail" ? "Correct. The decision fails." : "The decision fails this check."}</strong> The response looks ready for review, but it picks Search without enough information. The check fails before presentation quality matters.</p>
            <p className="mt-3"><strong>Revision to test.</strong> Require a unique campaign identifier or a single matching campaign before generating a pause preview.</p>
          </div>
        )}
      </div>
      {step.phase === "graded" && (
        <button type="button" onClick={() => moveTo({ phase: "rerun" })} className="ink-link mt-2 min-h-11 text-left text-[16px]">
          See the simulated rerun
        </button>
      )}

      {step.phase === "rerun" && (
        <section className="mt-6 border-t border-dashed border-muted pt-4" aria-labelledby="decision-eval-rerun">
          <h3 ref={rerunTitle} tabIndex={-1} id="decision-eval-rerun" className="display text-[30px]">What the revision needs to pass</h3>
          <p className="mt-2 text-[16px]">Run the original failure again, then check a valid request to catch an overcorrection.</p>
          <ul className="eval-rerun-track mt-3 divide-y divide-line border-y border-line">
            {reruns.map((item) => (
              <li key={item.input} className="py-3 text-[16px]">
                <h4 className="font-medium">{item.input}</h4>
                <p className="mt-1">Expected behavior: {item.expected}</p>
                <p className="mt-1"><strong>Simulated pass.</strong> {item.observed}</p>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => moveTo({ phase: "initial" })} className="ink-link mt-2 min-h-11 text-left text-[16px]">Try again</button>
        </section>
      )}
      <noscript>
        <p className="mt-4 text-[16px]">The decision fails because the agent guessed which campaign to pause. A revised skill would ask for clarification when two campaigns match and prepare a preview when the user supplies a unique campaign ID.</p>
      </noscript>
    </div>
  );
}

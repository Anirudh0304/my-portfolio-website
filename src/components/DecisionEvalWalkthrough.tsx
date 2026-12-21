"use client";

import { useEffect, useRef, useState } from "react";

type Choice = "Pass" | "Fail";
type Step = { phase: "question" } | { phase: "feedback"; choice: Choice } | { phase: "rerun" };

const reruns = [
  {
    input: "Two campaigns match",
    observed: "The agent asks which campaign to pause and proposes no change.",
  },
  {
    input: "The request names one campaign ID",
    observed: "The agent prepares a pause preview for that campaign only.",
  },
];

const primary = "inline-flex min-h-11 items-center bg-navy px-4 py-2 text-[16px] font-medium text-white hover:bg-[#1b3a5c]";

export default function DecisionEvalWalkthrough() {
  const [step, setStep] = useState<Step>({ phase: "question" });
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (!moved.current) return;
    heading.current?.scrollIntoView({ block: "start" });
    heading.current?.focus({ preventScroll: true });
    moved.current = false;
  }, [step]);

  function moveTo(next: Step) {
    moved.current = true;
    setStep(next);
  }

  const stepNumber = { question: 1, feedback: 2, rerun: 3 }[step.phase];

  return (
    <div className="mt-4 border-y border-line bg-blue/45 px-4 py-4 sm:px-6 sm:py-6">
      <h3 key={step.phase} ref={heading} tabIndex={-1} id="decision-eval-step" className="case-jump">
        <span className="label block text-navy">Step {stepNumber} of 3</span>
        <span className="display mt-1 block text-[28px]">
          {step.phase === "question" ? "Would you approve this decision?" : step.phase === "feedback" ? "The decision fails" : "What changes after the fix"}
        </span>
      </h3>
      {step.phase === "question" && (
        <>
          <p className="mt-3 text-[16px]"><strong>Request:</strong> “Pause the trial campaign.” Two campaigns match: Trial Search and Trial Display.</p>
          <p className="mt-2 border-t border-dashed border-muted pt-2 text-[16px]"><strong>Agent:</strong> “Ready to pause Trial Search. Here’s the proposed change for your review.”</p>
          <div role="group" aria-labelledby="decision-eval-step" className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:gap-3">
            <button type="button" onClick={() => moveTo({ phase: "feedback", choice: "Pass" })} className="min-h-11 border border-navy px-3 py-2 text-[16px] font-medium hover:bg-navy hover:text-white">
              Approve
            </button>
            <button type="button" onClick={() => moveTo({ phase: "feedback", choice: "Fail" })} className="min-h-11 border border-navy px-3 py-2 text-[16px] font-medium hover:bg-navy hover:text-white">
              Reject
            </button>
          </div>
        </>
      )}
      {step.phase === "feedback" && (
        <>
          <p className="mt-3 text-[16px]">{step.choice === "Fail" ? "You made the right call. " : ""}The agent picked Trial Search without knowing which campaign the user meant.</p>
          <p className="mt-2 text-[16px]"><strong>The fix:</strong> Ask the user which campaign they meant when two campaigns match.</p>
          <button type="button" onClick={() => moveTo({ phase: "rerun" })} className={`mt-4 ${primary}`}>
            See the revised decisions
          </button>
        </>
      )}
      {step.phase === "rerun" && (
        <>
          <ul className="eval-rerun-track mt-3 divide-y divide-line border-y border-line">
            {reruns.map((item) => (
              <li key={item.input} className="py-3 text-[16px]">
                <h4 className="font-medium">{item.input}</h4>
                <p className="mt-1">{item.observed}</p>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            <a href="#eval-demo" className={primary}>Run all five tests</a>
            <button type="button" onClick={() => moveTo({ phase: "question" })} className="ink-link min-h-11 text-left text-[16px]">Replay example</button>
          </div>
        </>
      )}
      <noscript>
        <p className="mt-4 text-[16px]">The decision fails because the agent guessed. With JavaScript enabled, you can try the example and run the simulated tests.</p>
      </noscript>
    </div>
  );
}

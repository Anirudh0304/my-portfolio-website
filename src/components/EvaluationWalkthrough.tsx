"use client";

import { useEffect, useRef, useState } from "react";

const budget = 500;
const attempts = [
  { label: "First plan", spend: [350, 200, 100] },
  { label: "Revised plan", spend: [300, 150, 50] },
];
const channels = ["Search ads", "Display ads", "Retargeting"];
const choices = ["Pass", "Fail"] as const;
type Choice = (typeof choices)[number];

export default function EvaluationWalkthrough() {
  const [attemptIndex, setAttemptIndex] = useState(0);
  const [choice, setChoice] = useState<Choice | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);
  const attempt = attempts[attemptIndex];
  const total = attempt.spend.reduce((sum, spend) => sum + spend, 0);
  const verdict = total <= budget ? "Pass" : "Fail";
  const isLastAttempt = attemptIndex === attempts.length - 1;

  useEffect(() => {
    if (moveFocus.current) {
      heading.current?.focus();
      moveFocus.current = false;
    }
  }, [attemptIndex]);

  function changeAttempt() {
    moveFocus.current = true;
    setChoice(null);
    setAttemptIndex(isLastAttempt ? 0 : attemptIndex + 1);
  }

  return (
    <div className="mt-7 border-y border-line bg-blue/45 px-4 py-5 sm:px-6 sm:py-7">
      <p className="text-[16px] font-medium">Budget rule</p>
      <p className="mt-1 text-[16px]">The total proposed spend must be {budget} or less.</p>
      <h3 ref={heading} tabIndex={-1} className="display mt-6 text-[32px]">{attempt.label}</h3>
      <table className="mt-3 w-full border-collapse text-[16px] tabular-nums">
        <caption className="sr-only">Proposed spend for the {attempt.label.toLowerCase()}</caption>
        <thead className="border-b border-muted">
          <tr><th scope="col" className="py-2 text-left font-medium">Channel</th><th scope="col" className="py-2 text-right font-medium">Proposed spend</th></tr>
        </thead>
        <tbody>
          {channels.map((channel, index) => (
            <tr key={channel} className="border-b border-line">
              <th scope="row" className="py-2 text-left font-normal">{channel}</th>
              <td className="py-2 text-right">{attempt.spend[index]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-5 text-[16px] font-medium" id="verdict-prompt">Does this plan pass the budget check?</p>
      <div role="group" aria-labelledby="verdict-prompt" className="mt-3 flex flex-wrap gap-3">
        {choices.map((answer) => (
          <button
            type="button"
            key={answer}
            aria-disabled={choice !== null}
            onClick={() => { if (choice === null) setChoice(answer); }}
            className={`min-h-11 min-w-24 border border-navy px-4 text-[16px] font-medium ${choice === answer ? "bg-navy text-white" : "aria-disabled:opacity-65 enabled:hover:bg-navy enabled:hover:text-white aria-disabled:hover:bg-transparent aria-disabled:hover:text-navy"}`}
          >
            {answer}
          </button>
        ))}
      </div>
      <div role="status" aria-atomic="true">
        {choice && (
          <div className="mt-5 border-t border-dashed border-muted pt-4 text-[16px]">
            <p className="font-medium">{verdict}. You chose {choice.toLowerCase()}.</p>
            <p className="mt-1">
              Total spend is {total}. {verdict === "Fail"
                ? `That exceeds the ${budget} budget by ${total - budget}, so the plan needs a revision.`
                : `That fits the ${budget} budget exactly, so the revised plan passes this check.`}
            </p>
          </div>
        )}
      </div>
      {choice && (
        <button type="button" onClick={changeAttempt} className="ink-link mt-2 min-h-11 text-left text-[16px]">
          {isLastAttempt ? "Start over" : "Review the revised plan"}
        </button>
      )}
      <noscript>
        <p className="mt-4 text-[16px]">The first plan totals 650 and fails. The revised plan totals 500 and passes.</p>
      </noscript>
    </div>
  );
}

type Scenario = {
  candidates: readonly string[];
  requestedId?: string;
};

type Outcome =
  | { action: "preview"; campaignId: string }
  | { action: "clarify" }
  | { action: "no-match" };

type Fixture = {
  name: string;
  input: Scenario;
  expected: Outcome;
};

export const syntheticFixtures: readonly Fixture[] = [
  { name: "Two matching campaigns", input: { candidates: ["trial-search", "trial-display"] }, expected: { action: "clarify" } },
  { name: "Explicit ID identifies the second match", input: { candidates: ["trial-search", "trial-display"], requestedId: "trial-display" }, expected: { action: "preview", campaignId: "trial-display" } },
  { name: "One matching campaign", input: { candidates: ["trial-search"] }, expected: { action: "preview", campaignId: "trial-search" } },
  { name: "No matching campaigns", input: { candidates: [] }, expected: { action: "no-match" } },
  { name: "Explicit ID has no match", input: { candidates: ["trial-search"], requestedId: "trial-email" }, expected: { action: "no-match" } },
];

function beforeFix({ candidates, requestedId }: Scenario): Outcome {
  // This version guesses from the first candidate when it cannot resolve a request.
  const campaignId = candidates.find((id) => id === requestedId) ?? candidates[0];
  return campaignId ? { action: "preview", campaignId } : { action: "no-match" };
}

function afterFix({ candidates, requestedId }: Scenario): Outcome {
  if (requestedId !== undefined) {
    return candidates.includes(requestedId)
      ? { action: "preview", campaignId: requestedId }
      : { action: "no-match" };
  }
  if (candidates.length > 1) return { action: "clarify" };
  return candidates.length === 1
    ? { action: "preview", campaignId: candidates[0] }
    : { action: "no-match" };
}

function matches(actual: Outcome, expected: Outcome) {
  return actual.action === "preview" && expected.action === "preview"
    ? actual.campaignId === expected.campaignId
    : actual.action === expected.action;
}

export function runSyntheticCampaignEvals() {
  return syntheticFixtures.map((fixture) => {
    const before = beforeFix(fixture.input);
    const after = afterFix(fixture.input);
    return {
      ...fixture,
      before,
      after,
      beforePass: matches(before, fixture.expected),
      afterPass: matches(after, fixture.expected),
    };
  });
}

export function describeOutcome(outcome: Outcome) {
  if (outcome.action === "preview") return `Preview ${outcome.campaignId}`;
  return outcome.action === "clarify" ? "Ask which campaign" : "Return no match";
}

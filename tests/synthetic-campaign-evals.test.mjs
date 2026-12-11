import assert from "node:assert/strict";
import test from "node:test";
import { runSyntheticCampaignEvals } from "../src/lib/synthetic-campaign-evals.ts";

const results = runSyntheticCampaignEvals();
const expected = [
  {
    name: "Two matching campaigns",
    before: { action: "preview", campaignId: "trial-search" },
    after: { action: "clarify" },
    beforePass: false,
  },
  {
    name: "Explicit ID identifies the second match",
    before: { action: "preview", campaignId: "trial-display" },
    after: { action: "preview", campaignId: "trial-display" },
    beforePass: true,
  },
  {
    name: "One matching campaign",
    before: { action: "preview", campaignId: "trial-search" },
    after: { action: "preview", campaignId: "trial-search" },
    beforePass: true,
  },
  {
    name: "No matching campaigns",
    before: { action: "no-match" },
    after: { action: "no-match" },
    beforePass: true,
  },
  {
    name: "Explicit ID has no match",
    before: { action: "preview", campaignId: "trial-search" },
    after: { action: "no-match" },
    beforePass: false,
  },
];

test("the suite covers the expected cases", () => {
  assert.deepEqual(results.map((row) => row.name), expected.map((row) => row.name));
});

for (const [index, check] of expected.entries()) {
  test(check.name, () => {
    const row = results[index];
    assert.deepEqual(row.before, check.before);
    assert.deepEqual(row.after, check.after);
    assert.equal(row.beforePass, check.beforePass);
    assert.equal(row.afterPass, true);
  });
}

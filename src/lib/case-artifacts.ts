import { conversionCasePath, evalsCasePath, growthCasePath, preflightCasePath } from "./content";

export type CaseArtifact = {
  title: string;
  rows: readonly (readonly [label: string, value: string])[];
};

export const caseArtifacts = new Map<string, CaseArtifact>([
  [growthCasePath, { title: "Campaign-planning skill brief", rows: [
    ["Goal", "Propose a plan for review"],
    ["Acceptance check", "Proposed spend ≤ 500"],
  ] }],
  [evalsCasePath, { title: "Ambiguous campaign request", rows: [
    ["Before · Fail", "Guesses a campaign"],
    ["After · Pass", "Asks which campaign"],
  ] }],
  [preflightCasePath, { title: "Conflict report", rows: [
    ["New conflict", "Must-keep search"],
    ["Existing conflict", "Free-trial phrase"],
  ] }],
  [conversionCasePath, { title: "Report coverage", rows: [
    ["Oct 2 · Ads", "Missing row"],
    ["Corrected export", "56 vs. 55 conversions"],
  ] }],
]);

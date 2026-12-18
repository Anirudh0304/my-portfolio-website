import { conversionCasePath, evalsCasePath, growthCasePath, preflightCasePath } from "./content";

export type CaseArtifact = {
  title: string;
  rows: readonly (readonly [label: string, value: string])[];
};

export const caseArtifacts = new Map<string, CaseArtifact>([
  [growthCasePath, { title: "Campaign-planning skill brief", rows: [
    ["Budget cap", "500 units"],
    ["Plan", "650 units · 150 over"],
  ] }],
  [evalsCasePath, { title: "Ambiguous campaign request", rows: [
    ["Request", "Pause the trial campaign"],
    ["Matches", "Trial · Search and Trial · Display"],
  ] }],
  [preflightCasePath, { title: "Conflict report", rows: [
    ["Protected search", "free project management software"],
    ["New rules", "free and [free project management software]"],
  ] }],
  [conversionCasePath, { title: "Report coverage", rows: [
    ["Old gap", "19 purchases"],
    ["Missing day", "Comparison withheld"],
    ["Corrected export", "56 vs. 55 · gap of 1"],
  ] }],
]);

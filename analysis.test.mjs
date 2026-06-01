import assert from "node:assert/strict";
import { analyzeLaunchSignals } from "../src/analysis.mjs";

const launchNotes = `
Enterprise prospects love the weekly report, but security review is blocked until SOC 2,
SSO, audit logs, and data retention are documented. Setup is confusing for invited users.
The dashboard gets slow with large accounts, and Salesforce sync is unreliable.
`;

const result = analyzeLaunchSignals(launchNotes, {
  marketPressure: 76,
  modelStrictness: 64,
  riskTolerance: 38,
  now: "2026-05-29T00:00:00.000Z"
});

assert.equal(result.id.startsWith("sf-"), true);
assert.equal(result.createdAt, "2026-05-29T00:00:00.000Z");
assert.equal(Number.isInteger(result.readiness), true);
assert.equal(result.themeScores.length >= 5, true);
assert.equal(result.opportunities.length >= 3, true);
assert.equal(result.risks.length >= 3, true);
assert.equal(result.roadmap.length >= 4, true);
assert.equal(result.evidenceLedger.length >= 3, true);

const topThemes = result.themeScores.slice(0, 4).map((theme) => theme.id);
assert.equal(topThemes.includes("trust"), true);
assert.equal(topThemes.includes("performance") || topThemes.includes("integration"), true);

const trustRisk = result.risks.find((risk) => risk.id === "trust-gap");
assert.ok(trustRisk);
assert.equal(trustRisk.owner, "Security");
assert.equal(trustRisk.score > 50, true);

const empty = analyzeLaunchSignals("", { now: "2026-05-29T00:00:00.000Z" });
assert.equal(empty.brief.length, 4);
assert.equal(empty.risks.length >= 1, true);
assert.equal(empty.confidence < result.confidence, true);

console.log("analysis.test.mjs passed");

// SignalForge AI — tests/analysis.test.mjs
import { analyzeLaunchSignals } from "../src/analysis.mjs";

let passed = 0;
let failed = 0;

function assert(label, condition) {
  if (condition) {
    console.log(`  ✓ ${label}`);
    passed++;
  } else {
    console.error(`  ✗ ${label}`);
    failed++;
  }
}

console.log("\nSignalForge AI — analysis.mjs test suite\n");

// ── Test 1: Empty input
console.log("1. Empty input");
{
  const result = analyzeLaunchSignals("");
  assert("returns an id", typeof result.id === "string" && result.id.startsWith("sf-"));
  assert("readiness is a number", typeof result.readiness === "number");
  assert("confidence >= 22", result.confidence >= 22);
  assert("brief has 4 items", result.brief.length === 4);
}

// ── Test 2: Rich founder launch text
console.log("\n2. Rich founder launch text");
{
  const text = `Beta customers love the automated onboarding checklist, but setup takes too long.
    Security reviewers want SOC 2, SSO, audit logs, and data retention. Two enterprise prospects
    will not move forward until Salesforce and HubSpot syncs are reliable. The weekly launch
    report saves three hours every Friday. Engineering is worried about slow dashboard loading
    for accounts with more than 10,000 records.`;
  const result = analyzeLaunchSignals(text);
  assert("readiness between 12 and 96", result.readiness >= 12 && result.readiness <= 96);
  assert("confidence between 35 and 94", result.confidence >= 35 && result.confidence <= 94);
  assert("has at least one theme with score > 0", result.themeScores.some((t) => t.score > 0));
  assert("has at least one risk", result.risks.length >= 1);
  assert("has at least one opportunity", result.opportunities.length >= 1);
  assert("roadmap has items", result.roadmap.length >= 1);
  assert("evidence ledger has items", result.evidenceLedger.length >= 1);
  assert("createdAt is ISO string", typeof result.createdAt === "string");
}

// ── Test 3: Options affect scores
console.log("\n3. Options affect readiness");
{
  const text = "We have strong sales momentum but security compliance is a concern.";
  const relaxed = analyzeLaunchSignals(text, { modelStrictness: 10, riskTolerance: 80, marketPressure: 90 });
  const strict   = analyzeLaunchSignals(text, { modelStrictness: 90, riskTolerance: 10, marketPressure: 20 });
  assert("relaxed readiness >= strict readiness", relaxed.readiness >= strict.readiness);
}

// ── Test 4: Determinism
console.log("\n4. Deterministic output");
{
  const text = "Customers are happy. Integrations are broken. Performance is slow.";
  const opts = { marketPressure: 50, modelStrictness: 50, riskTolerance: 50, now: "2026-01-01T00:00:00Z" };
  const a = analyzeLaunchSignals(text, opts);
  const b = analyzeLaunchSignals(text, opts);
  assert("same id", a.id === b.id);
  assert("same readiness", a.readiness === b.readiness);
  assert("same confidence", a.confidence === b.confidence);
}

// ── Test 5: Security/compliance signals
console.log("\n5. Security signals detected");
{
  const text = "Enterprise buyers require SOC 2 certification, SSO, and audit logs before signing.";
  const result = analyzeLaunchSignals(text);
  const secTheme = result.themeScores.find((t) => t.id === "security-compliance");
  assert("security theme scored > 0", secTheme && secTheme.score > 0);
}

// ── Summary
console.log(`\n${"─".repeat(42)}`);
console.log(`Results: ${passed} passed, ${failed} failed\n`);
if (failed > 0) process.exit(1);

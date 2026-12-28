import test from "node:test";
import assert from "node:assert/strict";
import {
  prioritiseOpportunities,
  scoreOpportunity,
  validateFinding
} from "../../src/domain/diagnostic.js";

const baseOpportunity = {
  title: "Improve the primary conversion path",
  impact: 5,
  confidence: 0.9,
  urgency: 4,
  effort: 2,
  cost: 2
};

test("scores a complete opportunity on a 0–100 scale", () => {
  const result = scoreOpportunity(baseOpportunity);
  assert.equal(result.priorityScore, 90.5);
  assert.equal(result.priorityBand, "high");
});

test("rejects missing or out-of-range scoring inputs", () => {
  assert.throws(
    () => scoreOpportunity({ ...baseOpportunity, confidence: 1.2 }),
    /confidence/
  );
  assert.throws(() => scoreOpportunity(null), /object/);
});

test("ranks opportunities by score and preserves stable ties", () => {
  const ranked = prioritiseOpportunities([
    { ...baseOpportunity, title: "First equal" },
    { ...baseOpportunity, title: "Second equal" },
    { ...baseOpportunity, title: "Lower priority", impact: 2, confidence: 0.4 }
  ]);
  assert.deepEqual(ranked.map((item) => item.rank), [1, 2, 3]);
  assert.deepEqual(ranked.slice(0, 2).map((item) => item.title), ["First equal", "Second equal"]);
});

test("does not accept a finding without traceable evidence", () => {
  const result = validateFinding({
    title: "The primary call to action is unclear",
    category: "website",
    kind: "observation",
    confidence: 0.8,
    evidence: []
  });
  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /evidence item is required/i);
});

test("accepts a finding with source, excerpt and observation time", () => {
  const result = validateFinding({
    title: "The primary call to action is unclear",
    category: "website",
    kind: "observation",
    confidence: 0.8,
    evidence: [{
      source: "https://example.com/",
      excerpt: "The page contains two competing primary actions.",
      observedAt: "2026-12-28T10:00:00.000Z"
    }]
  });
  assert.deepEqual(result, { valid: true, errors: [] });
});

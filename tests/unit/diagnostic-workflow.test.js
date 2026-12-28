import test from "node:test";
import assert from "node:assert/strict";
import { buildDiagnosticDraft } from "../../src/domain/diagnostic-workflow.js";

const workspace = { id: "ws-1", organisationId: "org-1" };
const businessProfile = {
  workspaceId: "ws-1", organisationId: "org-1", businessName: "Example Co", version: 2
};
const evidence = [{
  id: "ev-1", workspaceId: "ws-1", organisationId: "org-1",
  status: "accepted", trust: "reviewed",
  source: "https://example.com/", excerpt: "Two competing primary actions are visible.",
  observedAt: "2026-12-28T10:00:00.000Z"
}];
const finding = {
  id: "finding-1", title: "Competing primary actions", category: "website",
  kind: "observation", confidence: 0.9,
  evidence: [{ evidenceId: "ev-1", source: evidence[0].source,
    excerpt: evidence[0].excerpt, observedAt: evidence[0].observedAt }]
};
const opportunity = {
  title: "Clarify the primary conversion path", findingIds: ["finding-1"],
  impact: 5, confidence: 0.9, urgency: 4, effort: 2, cost: 2
};
const input = {
  workspace, businessProfile, evidence, findings: [finding],
  opportunities: [opportunity], startDate: "2026-12-29"
};

test("builds a reviewable evidence-backed diagnostic and draft plan", () => {
  const result = buildDiagnosticDraft(input);
  assert.equal(result.status, "draft");
  assert.equal(result.findings[0].evidence[0].evidenceId, "ev-1");
  assert.equal(result.opportunities[0].rank, 1);
  assert.equal(result.growthPlan.tasks.length, 1);
  assert.equal(result.executionAllowed, false);
  assert.equal(result.requiresHumanReview, true);
});

test("rejects pending or unreviewed evidence", () => {
  assert.throws(() => buildDiagnosticDraft({
    ...input, evidence: [{ ...evidence[0], status: "pending_review" }]
  }), /cannot support/i);
});

test("rejects cross-workspace business profiles and evidence", () => {
  assert.throws(() => buildDiagnosticDraft({
    ...input, businessProfile: { ...businessProfile, workspaceId: "ws-other" }
  }), /does not belong/i);
  assert.throws(() => buildDiagnosticDraft({
    ...input, evidence: [{ ...evidence[0], organisationId: "org-other" }]
  }), /outside the resolved workspace/i);
});

test("rejects fabricated or substituted evidence references", () => {
  const substituted = { ...finding, evidence: [{
    ...finding.evidence[0], excerpt: "A made-up performance claim."
  }] };
  assert.throws(() => buildDiagnosticDraft({
    ...input, findings: [substituted]
  }), /not present in the reviewed evidence set/i);
});

test("rejects opportunities without findings or with foreign finding IDs", () => {
  assert.throws(() => buildDiagnosticDraft({
    ...input, opportunities: [{ ...opportunity, findingIds: [] }]
  }), /at least one finding/i);
  assert.throws(() => buildDiagnosticDraft({
    ...input, opportunities: [{ ...opportunity, findingIds: ["foreign"] }]
  }), /outside this diagnostic/i);
});

test("rejects diagnostics without reviewed evidence or findings", () => {
  assert.throws(() => buildDiagnosticDraft({ ...input, evidence: [] }), /reviewed evidence/i);
  assert.throws(() => buildDiagnosticDraft({ ...input, findings: [] }), /finding/i);
});

import test from "node:test";
import assert from "node:assert/strict";
import { evaluateProspectQualification } from "../../functions/lib/revenue-engine/qualification.js";

const categories = {
  booking_friction: { score: 35, evidence: [{ level: "observed", sourceUrl: "https://business.example", checkedAt: "2026-12-27T10:00:00Z", note: "No working enquiry or booking CTA is visible." }] },
  one_page_fit: { score: 20, evidence: [{ level: "observed", sourceUrl: "https://business.example/services", checkedAt: "2026-12-27T10:00:00Z", note: "A single service landing page can address the observed journey." }] },
  business_active: { score: 15, evidence: [{ level: "observed", sourceUrl: "https://directory.example/listing", checkedAt: "2026-12-27T10:00:00Z", note: "Current public listing and recent activity were checked." }] },
  public_contact: { score: 10, evidence: [{ level: "observed", sourceUrl: "https://business.example/contact", checkedAt: "2026-12-27T10:00:00Z", note: "An organisational contact route is published." }] },
  service_information: { score: 10, evidence: [{ level: "observed", sourceUrl: "https://business.example/services", checkedAt: "2026-12-27T10:00:00Z", note: "Services and location are described on the official page." }] },
  demo_asset_readiness: { score: 10, evidence: [{ level: "observed", sourceUrl: "https://business.example", checkedAt: "2026-12-27T10:00:00Z", note: "A useful private concept can be created with licensed neutral assets." }] }
};

test("scores a fully evidenced prospect using the fixed 100-point rubric", () => {
  const result = evaluateProspectQualification({ rubricVersion: "v1", categories, hardDisqualifiers: [] });
  assert.equal(result.valid, true);
  assert.equal(result.score, 100);
  assert.equal(result.outcome, "priority");
});

test("hard disqualifiers override a high score", () => {
  const result = evaluateProspectQualification({
    rubricVersion: "v1", categories,
    hardDisqualifiers: [{ code: "DO_NOT_CONTACT", reason: "The business opted out." }]
  });
  assert.equal(result.valid, true);
  assert.equal(result.score, 100);
  assert.equal(result.outcome, "disqualified");
});

test("rejects a score without source evidence", () => {
  const changed = structuredClone(categories);
  changed.booking_friction.evidence = [];
  const result = evaluateProspectQualification({ rubricVersion: "v1", categories: changed, hardDisqualifiers: [] });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("cannot score without evidence")));
});

test("rejects invalid source URLs and timestamps", () => {
  const changed = structuredClone(categories);
  changed.booking_friction.evidence[0].sourceUrl = "javascript:alert(1)";
  changed.booking_friction.evidence[0].checkedAt = "yesterday";
  const result = evaluateProspectQualification({ rubricVersion: "v1", categories: changed, hardDisqualifiers: [] });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("HTTP(S) sourceUrl")));
  assert.ok(result.errors.some((error) => error.includes("valid checkedAt")));
});

test("inferred-only evidence cannot claim full observed credit", () => {
  const changed = structuredClone(categories);
  changed.booking_friction.evidence = [{ level: "inferred", sourceUrl: "https://business.example", checkedAt: "2026-12-27T10:00:00Z", note: "A likely booking friction hypothesis." }];
  const result = evaluateProspectQualification({ rubricVersion: "v1", categories: changed, hardDisqualifiers: [] });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("inferred-only score")));
});

test("unknown evidence cannot produce a positive score", () => {
  const changed = structuredClone(categories);
  changed.public_contact = { score: 5, evidence: [{ level: "unknown" }] };
  const result = evaluateProspectQualification({ rubricVersion: "v1", categories: changed, hardDisqualifiers: [] });
  assert.equal(result.valid, false);
});

test("rejects missing and unknown rubric categories", () => {
  const changed = structuredClone(categories);
  delete changed.service_information;
  changed.unapproved_category = { score: 1, evidence: [] };
  const result = evaluateProspectQualification({ rubricVersion: "v1", categories: changed, hardDisqualifiers: [] });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("Missing qualification category")));
  assert.ok(result.errors.some((error) => error.includes("Unknown qualification category")));
});

test("enforces the manual-review band", () => {
  const changed = structuredClone(categories);
  changed.booking_friction.score = 10;
  changed.one_page_fit.score = 10;
  changed.business_active.score = 10;
  changed.public_contact.score = 10;
  changed.service_information.score = 10;
  changed.demo_asset_readiness.score = 10;
  const result = evaluateProspectQualification({ rubricVersion: "v1", categories: changed, hardDisqualifiers: [] });
  assert.equal(result.score, 60);
  assert.equal(result.outcome, "manual_review");
});

test("does not qualify low-scoring prospects", () => {
  const changed = structuredClone(categories);
  for (const value of Object.values(changed)) value.score = 0;
  const result = evaluateProspectQualification({ rubricVersion: "v1", categories: changed, hardDisqualifiers: [] });
  assert.equal(result.score, 0);
  assert.equal(result.outcome, "not_qualified");
});

test("rejects malformed disqualifier records", () => {
  const result = evaluateProspectQualification({ rubricVersion: "v1", categories, hardDisqualifiers: [{ code: "NO_REASON" }] });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("requires code and reason")));
});

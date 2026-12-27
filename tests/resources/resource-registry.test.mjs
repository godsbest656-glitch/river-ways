import test from "node:test";
import assert from "node:assert/strict";
import { evaluateResource, validateResourceRegistry } from "../../scripts/validate-resource-registry.mjs";

const baseResource = {
  id: "sample-tool",
  name: "Sample Tool",
  kind: "repository",
  category: "automation",
  sourceUrl: "https://github.com/example/sample",
  capabilityIds: ["RW-U-002"],
  intendedUse: "A candidate used to test registry validation.",
  decision: "evaluate",
  status: "candidate",
  evaluation: {
    licence: "not_audited",
    maintenance: "not_audited",
    security: "not_audited",
    integration: "not_audited",
    cost: "not_audited"
  },
  evidence: [],
  notes: "Fixture only."
};

function registryWith(resource = baseResource) {
  return {
    schemaVersion: 1,
    registryId: "RW-RESOURCE-TEST-001",
    owner: "River Ways",
    scope: "Test fixture.",
    policy: {},
    resources: [structuredClone(resource)]
  };
}

test("accepts a well-formed candidate without implying adoption", () => {
  const result = validateResourceRegistry(registryWith());
  assert.equal(result.valid, true);
  assert.equal(evaluateResource(baseResource).readiness, "not_ready");
});

test("rejects duplicate resource identifiers", () => {
  const registry = registryWith();
  registry.resources.push({ ...structuredClone(baseResource), name: "Second tool" });
  const result = validateResourceRegistry(registry);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("duplicate resource id")));
});

test("rejects invalid or non-HTTP source URLs", () => {
  const resource = { ...structuredClone(baseResource), sourceUrl: "javascript:alert(1)" };
  assert.ok(validateResourceRegistry(registryWith(resource)).errors.some((error) => error.includes("sourceUrl")));
});

test("rejects unknown capability identifiers", () => {
  const resource = { ...structuredClone(baseResource), capabilityIds: ["not-a-capability"] };
  assert.ok(validateResourceRegistry(registryWith(resource)).errors.some((error) => error.includes("capabilityIds")));
});

test("rejects unknown evaluation states", () => {
  const resource = structuredClone(baseResource);
  resource.evaluation.security = "probably-safe";
  assert.ok(validateResourceRegistry(registryWith(resource)).errors.some((error) => error.includes("evaluation.security")));
});

test("does not allow approval without all assessments and evidence", () => {
  const resource = { ...structuredClone(baseResource), status: "approved", decision: "adopt" };
  const result = validateResourceRegistry(registryWith(resource));
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("evaluation and evidence are incomplete")));
});

test("does not allow operational status without operational-test evidence", () => {
  const resource = structuredClone(baseResource);
  resource.status = "operational";
  resource.decision = "integrate";
  resource.evaluation = Object.fromEntries(["licence", "maintenance", "security", "integration", "cost"].map((key) => [key, "pass"]));
  resource.evidence = ["licence_review", "maintenance_review", "security_review", "integration_test", "cost_review"].map((kind) => ({
    kind, ref: "https://example.com/evidence", recordedAt: "2026-12-27T00:00:00.000Z", summary: "Fixture evidence."
  }));
  const result = validateResourceRegistry(registryWith(resource));
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("requires operational_test evidence")));
});

test("rejects evidence without a valid reference and timestamp", () => {
  const resource = structuredClone(baseResource);
  resource.evidence = [{ kind: "discovery", ref: "file:///tmp/evidence", recordedAt: "yesterday", summary: "Invalid fixture." }];
  const result = validateResourceRegistry(registryWith(resource));
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("ref must be an HTTP(S) URL")));
  assert.ok(result.errors.some((error) => error.includes("valid timestamp")));
});

test("requires rejected and deferred decisions to agree with status", () => {
  const rejected = { ...structuredClone(baseResource), status: "rejected", decision: "evaluate" };
  const deferred = { ...structuredClone(baseResource), status: "deferred", decision: "evaluate" };
  assert.ok(validateResourceRegistry(registryWith(rejected)).errors.some((error) => error.includes("rejected status")));
  assert.ok(validateResourceRegistry(registryWith(deferred)).errors.some((error) => error.includes("deferred status")));
});

test("readiness score reflects only verified evaluation dimensions", () => {
  const resource = structuredClone(baseResource);
  resource.evaluation.licence = "pass";
  resource.evaluation.maintenance = "pass";
  assert.equal(evaluateResource(resource).score, 40);
  assert.equal(evaluateResource(resource).passed, 2);
});

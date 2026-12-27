import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REQUIRED_EVALUATIONS = ["licence", "maintenance", "security", "integration", "cost"];
const VERIFICATION_STATES = new Set(["not_audited", "unknown", "pass", "fail", "not_applicable"]);
const RESOURCE_KINDS = new Set(["repository", "protocol", "standard", "product", "reference"]);
const RESOURCE_STATUSES = new Set(["candidate", "investigating", "approved", "integrated", "operational", "rejected", "deferred"]);
const DECISIONS = new Set(["evaluate", "reuse_existing", "adopt", "integrate", "adapt", "learn_from", "defer", "reject"]);
const EVIDENCE_KINDS = new Set([
  "discovery", "licence_review", "maintenance_review", "security_review",
  "integration_test", "operational_test", "cost_review", "source_review"
]);
const ADOPTION_EVIDENCE = {
  licence: "licence_review",
  maintenance: "maintenance_review",
  security: "security_review",
  integration: "integration_test",
  cost: "cost_review"
};

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function hasEvidence(resource, kind) {
  return Array.isArray(resource.evidence) && resource.evidence.some((item) =>
    item && item.kind === kind && isHttpUrl(item.ref) && !Number.isNaN(Date.parse(item.recordedAt))
  );
}

export function evaluateResource(resource) {
  const checks = REQUIRED_EVALUATIONS.map((key) => resource.evaluation?.[key] ?? "not_audited");
  const passed = checks.filter((value) => value === "pass").length;
  const score = Math.round((passed / REQUIRED_EVALUATIONS.length) * 100);
  const allAssessed = checks.every((value) => value === "pass" || value === "not_applicable");
  const evidenceComplete = REQUIRED_EVALUATIONS.every((key) => hasEvidence(resource, ADOPTION_EVIDENCE[key]));
  const integrationProven = hasEvidence(resource, "integration_test");
  const operationalProven = hasEvidence(resource, "operational_test");
  const eligibleForApproval = allAssessed && evidenceComplete;
  return {
    score,
    passed,
    total: REQUIRED_EVALUATIONS.length,
    allAssessed,
    evidenceComplete,
    integrationProven,
    operationalProven,
    eligibleForApproval,
    readiness: eligibleForApproval ? "eligible_for_approval" : "not_ready"
  };
}

export function validateResourceRegistry(registry) {
  const errors = [];
  if (!isRecord(registry)) return { valid: false, errors: ["Registry must be an object"] };
  if (registry.schemaVersion !== 1) errors.push("schemaVersion must be 1");
  if (typeof registry.registryId !== "string" || !/^[A-Z0-9-]{5,80}$/.test(registry.registryId)) errors.push("registryId must be a stable uppercase identifier");
  if (registry.owner !== "River Ways") errors.push("owner must be River Ways");
  if (typeof registry.scope !== "string" || !registry.scope.trim()) errors.push("scope is required");
  if (!isRecord(registry.policy)) errors.push("policy must be an object");
  if (!Array.isArray(registry.resources) || registry.resources.length === 0) {
    errors.push("resources must be a non-empty array");
    return { valid: errors.length === 0, errors };
  }

  const ids = new Set();
  for (const [index, resource] of registry.resources.entries()) {
    const prefix = `resources[${index}]`;
    if (!isRecord(resource)) {
      errors.push(`${prefix} must be an object`);
      continue;
    }
    if (typeof resource.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(resource.id)) {
      errors.push(`${prefix}.id must be a lowercase kebab-case identifier`);
    } else if (ids.has(resource.id)) {
      errors.push(`duplicate resource id: ${resource.id}`);
    } else {
      ids.add(resource.id);
    }
    for (const field of ["name", "category", "intendedUse"]) {
      if (typeof resource[field] !== "string" || !resource[field].trim()) errors.push(`${prefix}.${field} is required`);
    }
    if (!RESOURCE_KINDS.has(resource.kind)) errors.push(`${prefix}.kind is invalid`);
    if (!isHttpUrl(resource.sourceUrl)) errors.push(`${prefix}.sourceUrl must be an HTTP(S) URL`);
    if (!Array.isArray(resource.capabilityIds) || resource.capabilityIds.length === 0 ||
        resource.capabilityIds.some((id) => typeof id !== "string" || !/^RW-U-\\d{3}$/.test(id))) {
      errors.push(`${prefix}.capabilityIds must contain River Ways capability IDs`);
    }
    if (!DECISIONS.has(resource.decision)) errors.push(`${prefix}.decision is invalid`);
    if (!RESOURCE_STATUSES.has(resource.status)) errors.push(`${prefix}.status is invalid`);
    if (!isRecord(resource.evaluation)) {
      errors.push(`${prefix}.evaluation must be an object`);
    } else {
      for (const key of REQUIRED_EVALUATIONS) {
        if (!VERIFICATION_STATES.has(resource.evaluation[key])) errors.push(`${prefix}.evaluation.${key} is invalid`);
      }
    }
    if (!Array.isArray(resource.evidence)) {
      errors.push(`${prefix}.evidence must be an array`);
    } else {
      for (const [evidenceIndex, item] of resource.evidence.entries()) {
        if (!isRecord(item)) {
          errors.push(`${prefix}.evidence[${evidenceIndex}] must be an object`);
          continue;
        }
        if (!EVIDENCE_KINDS.has(item.kind)) errors.push(`${prefix}.evidence[${evidenceIndex}].kind is invalid`);
        if (!isHttpUrl(item.ref)) errors.push(`${prefix}.evidence[${evidenceIndex}].ref must be an HTTP(S) URL`);
        if (typeof item.recordedAt !== "string" || Number.isNaN(Date.parse(item.recordedAt))) {
          errors.push(`${prefix}.evidence[${evidenceIndex}].recordedAt must be a valid timestamp`);
        }
        if (typeof item.summary !== "string" || !item.summary.trim()) {
          errors.push(`${prefix}.evidence[${evidenceIndex}].summary is required`);
        }
      }
    }

    if (["approved", "integrated", "operational"].includes(resource.status)) {
      const readiness = evaluateResource(resource);
      if (!readiness.eligibleForApproval) {
        errors.push(`${prefix} cannot be ${resource.status}: evaluation and evidence are incomplete`);
      }
      if (!["adopt", "integrate", "adapt", "reuse_existing"].includes(resource.decision)) {
        errors.push(`${prefix} cannot be ${resource.status} with decision ${resource.decision}`);
      }
    }
    if (resource.status === "integrated" || resource.status === "operational") {
      if (!hasEvidence(resource, "integration_test")) errors.push(`${prefix} requires integration_test evidence`);
    }
    if (resource.status === "operational" && !hasEvidence(resource, "operational_test")) {
      errors.push(`${prefix} requires operational_test evidence`);
    }
    if (resource.status === "rejected" && resource.decision !== "reject") {
      errors.push(`${prefix} rejected status requires reject decision`);
    }
    if (resource.status === "deferred" && resource.decision !== "defer") {
      errors.push(`${prefix} deferred status requires defer decision`);
    }
  }
  return { valid: errors.length === 0, errors };
}

export async function loadResourceRegistry(file = path.join(ROOT, "docs/engineering/resources/resource-registry.json")) {
  return JSON.parse(await fs.readFile(file, "utf8"));
}

export async function runResourceRegistryGate(file) {
  const registry = await loadResourceRegistry(file);
  const result = validateResourceRegistry(registry);
  if (!result.valid) {
    process.stderr.write(`Resource registry validation failed ( ${result.errors.length} errors )\\n`);
    for (const error of result.errors) process.stderr.write(`- ${error}\\n`);
    return 1;
  }
  const counts = registry.resources.reduce((acc, resource) => {
    acc[resource.status] = (acc[resource.status] ?? 0) + 1;
    return acc;
  }, {});
  process.stdout.write(`Resource registry: PASS | ${registry.resources.length} resources | ${Object.entries(counts).map(([key, value]) => `${key}=${value}`).join(", ")}\\n`);
  process.stdout.write("PASS means registry integrity only; it does not certify upstream resources or integrations.\\n");
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const exitCode = await runResourceRegistryGate(process.argv[2]);
  process.exitCode = exitCode;
}

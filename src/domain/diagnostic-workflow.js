import { validateFinding, prioritiseOpportunities } from "./diagnostic.js";
import { createGrowthPlan } from "./growth-plan.js";

function requireText(value, label) {
  if (typeof value !== "string" || !value.trim()) throw new TypeError(`${label} is required.`);
  return value.trim();
}

/**
 * Builds a deterministic, evidence-grounded diagnostic draft.
 * Only accepted/reviewed evidence can support findings. This function does
 * not call an LLM, fetch URLs, or execute any recommended work.
 */
export function buildDiagnosticDraft({
  workspace,
  businessProfile,
  evidence,
  findings,
  opportunities,
  startDate,
  horizonDays = 30
}) {
  if (!workspace || typeof workspace.id !== "string" || !workspace.id.trim() ||
      typeof workspace.organisationId !== "string" || !workspace.organisationId.trim()) {
    throw new TypeError("A server-resolved workspace is required.");
  }
  if (!businessProfile || businessProfile.workspaceId !== workspace.id ||
      businessProfile.organisationId !== workspace.organisationId) {
    throw new Error("Business profile does not belong to the resolved workspace.");
  }
  requireText(businessProfile.businessName, "Business name");
  if (!Array.isArray(evidence) || evidence.length === 0) {
    throw new RangeError("At least one reviewed evidence item is required.");
  }
  if (!Array.isArray(findings) || findings.length === 0) {
    throw new RangeError("At least one evidence-backed finding is required.");
  }
  if (!Array.isArray(opportunities)) {
    throw new TypeError("Opportunities must be an array.");
  }

  const evidenceById = new Map();
  for (const item of evidence) {
    if (!item || typeof item.id !== "string" || !item.id.trim() ||
        item.workspaceId !== workspace.id ||
        item.organisationId !== workspace.organisationId) {
      throw new Error("Evidence item is outside the resolved workspace.");
    }
    if (item.status !== "accepted" || item.trust !== "reviewed") {
      throw new Error("Pending, rejected, archived or unreviewed evidence cannot support a diagnostic.");
    }
    requireText(item.source, "Evidence source");
    requireText(item.excerpt, "Evidence excerpt");
    if (typeof item.observedAt !== "string" || Number.isNaN(Date.parse(item.observedAt))) {
      throw new TypeError("Reviewed evidence needs a valid observedAt timestamp.");
    }
    if (evidenceById.has(item.id)) throw new RangeError("Evidence IDs must be unique.");
    evidenceById.set(item.id, item);
  }

  const findingById = new Map();
  const reviewedFindings = findings.map((finding) => {
    if (!finding || typeof finding.id !== "string" || !finding.id.trim() || findingById.has(finding.id)) {
      throw new TypeError("Every finding needs a unique id.");
    }
    if (!Array.isArray(finding.evidence) || finding.evidence.length === 0) {
      throw new Error(`Finding "${finding.title || finding.id}" has no evidence references.`);
    }
    for (const reference of finding.evidence) {
      const source = evidenceById.get(reference.evidenceId);
      if (!source || reference.source !== source.source ||
          reference.excerpt !== source.excerpt || reference.observedAt !== source.observedAt) {
        throw new Error(`Finding "${finding.title}" contains evidence not present in the reviewed evidence set.`);
      }
    }
    const validation = validateFinding(finding);
    if (!validation.valid) throw new TypeError(validation.errors.join(" "));
    const result = { ...finding, evidence: finding.evidence.map((reference) => ({
      evidenceId: reference.evidenceId,
      source: reference.source,
      excerpt: reference.excerpt,
      observedAt: reference.observedAt
    })) };
    findingById.set(result.id, result);
    return result;
  });

  const scoredOpportunities = opportunities.map((opportunity) => {
    if (!Array.isArray(opportunity.findingIds) || opportunity.findingIds.length === 0) {
      throw new Error("Every opportunity must reference at least one finding.");
    }
    for (const id of opportunity.findingIds) {
      if (!findingById.has(id)) throw new Error("Opportunity references a finding outside this diagnostic.");
    }
    return { ...opportunity };
  });
  const ranked = prioritiseOpportunities(scoredOpportunities);
  const plan = createGrowthPlan({ opportunities: ranked, startDate, horizonDays });

  return {
    id: `diagnostic-${workspace.id}-${startDate.replaceAll("-", "")}`,
    workspaceId: workspace.id,
    organisationId: workspace.organisationId,
    businessProfileVersion: businessProfile.version ?? null,
    status: "draft",
    evidenceIds: [...evidenceById.keys()],
    findings: reviewedFindings,
    opportunities: ranked,
    growthPlan: plan,
    generatedAt: new Date().toISOString(),
    executionAllowed: false,
    requiresHumanReview: true
  };
}

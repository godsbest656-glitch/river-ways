/**
 * Evidence-first diagnostic primitives.
 *
 * This module deliberately does not fetch websites or invent findings. Callers
 * must supply observed evidence and explicit scoring inputs from a diagnostic
 * workflow or a human reviewer.
 */

const FACTOR_KEYS = ["impact", "confidence", "urgency", "effort", "cost"];

function isFiniteRange(value, min, max) {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}

export function validateFinding(finding) {
  const errors = [];
  if (!finding || typeof finding !== "object") {
    return { valid: false, errors: ["Finding must be an object."] };
  }

  if (typeof finding.title !== "string" || !finding.title.trim()) {
    errors.push("A finding title is required.");
  }
  if (typeof finding.category !== "string" || !finding.category.trim()) {
    errors.push("A finding category is required.");
  }
  if (!["observation", "estimate", "hypothesis"].includes(finding.kind)) {
    errors.push("Finding kind must be observation, estimate or hypothesis.");
  }
  if (!Array.isArray(finding.evidence) || finding.evidence.length === 0) {
    errors.push("At least one evidence item is required.");
  } else {
    finding.evidence.forEach((item, index) => {
      if (!item || typeof item !== "object") {
        errors.push(`Evidence item ${index + 1} must be an object.`);
        return;
      }
      if (typeof item.source !== "string" || !item.source.trim()) {
        errors.push(`Evidence item ${index + 1} needs a source.`);
      }
      if (typeof item.excerpt !== "string" || !item.excerpt.trim()) {
        errors.push(`Evidence item ${index + 1} needs an excerpt or measured value.`);
      }
      if (typeof item.observedAt !== "string" || Number.isNaN(Date.parse(item.observedAt))) {
        errors.push(`Evidence item ${index + 1} needs a valid observedAt timestamp.`);
      }
    });
  }

  if (!isFiniteRange(finding.confidence, 0, 1)) {
    errors.push("Confidence must be a number between 0 and 1.");
  }

  return { valid: errors.length === 0, errors };
}

export function scoreOpportunity(opportunity) {
  if (!opportunity || typeof opportunity !== "object") {
    throw new TypeError("Opportunity must be an object.");
  }

  const invalid = FACTOR_KEYS.filter((key) => !isFiniteRange(
    opportunity[key],
    key === "confidence" ? 0 : 1,
    key === "confidence" ? 1 : 5
  ));
  if (invalid.length) {
    throw new RangeError(`Provide valid values for: ${invalid.join(", ")}.`);
  }

  // 0–100 score. Impact and confidence dominate; effort and cost reduce rank.
  const score = (
    (opportunity.impact / 5) * 40 +
    opportunity.confidence * 25 +
    (opportunity.urgency / 5) * 15 +
    ((6 - opportunity.effort) / 5) * 10 +
    ((6 - opportunity.cost) / 5) * 10
  );

  return {
    ...opportunity,
    priorityScore: Math.round(score * 10) / 10,
    priorityBand: score >= 75 ? "high" : score >= 55 ? "medium" : "later"
  };
}

export function prioritiseOpportunities(opportunities) {
  if (!Array.isArray(opportunities)) {
    throw new TypeError("Opportunities must be an array.");
  }

  return opportunities
    .map((opportunity, index) => ({
      ...scoreOpportunity(opportunity),
      sourceOrder: index
    }))
    .sort((a, b) => b.priorityScore - a.priorityScore || a.sourceOrder - b.sourceOrder)
    .map(({ sourceOrder, ...opportunity }, index) => ({
      ...opportunity,
      rank: index + 1
    }));
}

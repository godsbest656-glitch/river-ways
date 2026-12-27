const CATEGORY_LIMITS = Object.freeze({
  booking_friction: 35,
  one_page_fit: 20,
  business_active: 15,
  public_contact: 10,
  service_information: 10,
  demo_asset_readiness: 10
});

const OUTCOMES = Object.freeze({
  priority: "priority",
  manualReview: "manual_review",
  notQualified: "not_qualified",
  disqualified: "disqualified"
});

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function isTimestamp(value) {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

function validateCategory(category, value) {
  const errors = [];
  if (!Object.hasOwn(CATEGORY_LIMITS, category)) {
    return { errors: [`Unknown qualification category: ${category}`], score: 0 };
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { errors: [`${category} assessment must be an object`], score: 0 };
  }
  const max = CATEGORY_LIMITS[category];
  const score = value.score;
  if (!Number.isInteger(score) || score < 0 || score > max) {
    errors.push(`${category}.score must be an integer from 0 to ${max}`);
  }
  if (!Array.isArray(value.evidence)) {
    errors.push(`${category}.evidence must be an array`);
    return { errors, score: 0 };
  }

  const evidence = value.evidence;
  for (const [index, item] of evidence.entries()) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      errors.push(`${category}.evidence[${index}] must be an object`);
      continue;
    }
    if (!["observed", "inferred", "unknown"].includes(item.level)) {
      errors.push(`${category}.evidence[${index}].level is invalid`);
    }
    if (item.level !== "unknown") {
      if (!isHttpUrl(item.sourceUrl)) errors.push(`${category}.evidence[${index}] requires an HTTP(S) sourceUrl`);
      if (!isTimestamp(item.checkedAt)) errors.push(`${category}.evidence[${index}] requires a valid checkedAt timestamp`);
      if (typeof item.note !== "string" || item.note.trim().length < 8) {
        errors.push(`${category}.evidence[${index}] requires a descriptive note`);
      }
    }
  }

  const observed = evidence.some((item) => item?.level === "observed");
  const inferredOnly = evidence.length > 0 && evidence.every((item) => item?.level === "inferred" || item?.level === "unknown");
  if (score > 0 && evidence.length === 0) errors.push(`${category} cannot score without evidence`);
  if (score > 0 && !observed && inferredOnly && score > Math.floor(max / 2)) {
    errors.push(`${category} inferred-only score cannot exceed half its category limit`);
  }
  if (score > 0 && evidence.every((item) => item?.level === "unknown")) {
    errors.push(`${category} cannot score from unknown evidence`);
  }
  return { errors, score: Number.isInteger(score) && score >= 0 && score <= max ? score : 0 };
}

export function evaluateProspectQualification(input) {
  const errors = [];
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { valid: false, errors: ["Qualification input must be an object"], score: 0, outcome: OUTCOMES.notQualified };
  }
  if (input.rubricVersion !== "v1") errors.push("rubricVersion must be v1");
  if (!input.categories || typeof input.categories !== "object" || Array.isArray(input.categories)) {
    errors.push("categories must be an object");
    return { valid: false, errors, score: 0, outcome: OUTCOMES.notQualified };
  }

  const expected = Object.keys(CATEGORY_LIMITS);
  for (const category of expected) {
    if (!Object.hasOwn(input.categories, category)) {
      errors.push(`Missing qualification category: ${category}`);
      continue;
    }
    const result = validateCategory(category, input.categories[category]);
    errors.push(...result.errors);
  }
  for (const category of Object.keys(input.categories)) {
    if (!Object.hasOwn(CATEGORY_LIMITS, category)) errors.push(`Unknown qualification category: ${category}`);
  }

  const score = expected.reduce((total, category) => {
    const result = validateCategory(category, input.categories[category]);
    return total + result.score;
  }, 0);

  if (!Array.isArray(input.hardDisqualifiers)) {
    errors.push("hardDisqualifiers must be an array");
  } else {
    for (const [index, item] of input.hardDisqualifiers.entries()) {
      if (!item || typeof item.code !== "string" || !item.code.trim() ||
          typeof item.reason !== "string" || !item.reason.trim()) {
        errors.push(`hardDisqualifiers[${index}] requires code and reason`);
      }
    }
  }

  const disqualified = Array.isArray(input.hardDisqualifiers) && input.hardDisqualifiers.length > 0;
  const valid = errors.length === 0;
  const outcome = !valid ? OUTCOMES.notQualified
    : disqualified ? OUTCOMES.disqualified
    : score >= 70 ? OUTCOMES.priority
    : score >= 50 ? OUTCOMES.manualReview
    : OUTCOMES.notQualified;

  return {
    valid,
    errors,
    rubricVersion: input.rubricVersion,
    score,
    outcome,
    disqualifiers: Array.isArray(input.hardDisqualifiers) ? input.hardDisqualifiers : [],
    categoryLimits: CATEGORY_LIMITS
  };
}

export const QUALIFICATION_CATEGORY_LIMITS = CATEGORY_LIMITS;

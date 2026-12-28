const ALLOWED_STATUSES = new Set(["backlog", "ready", "in_progress", "blocked", "done"]);
const PRIORITY_ORDER = { high: 0, medium: 1, later: 2 };

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T12:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function addDays(dateString, days) {
  const date = new Date(`${dateString}T12:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function assertOpportunity(item, index) {
  if (!item || typeof item !== "object" || Array.isArray(item)) {
    throw new TypeError(`Opportunity ${index + 1} must be an object.`);
  }
  if (typeof item.title !== "string" || !item.title.trim()) {
    throw new TypeError(`Opportunity ${index + 1} needs a title.`);
  }
  if (!Object.hasOwn(PRIORITY_ORDER, item.priorityBand)) {
    throw new RangeError(`Opportunity ${index + 1} has an unsupported priority band.`);
  }
  if (!Number.isInteger(item.rank) || item.rank < 1) {
    throw new RangeError(`Opportunity ${index + 1} needs a positive integer rank.`);
  }
}

/**
 * Creates a deterministic planning draft from reviewed opportunities.
 * It creates work suggestions only; it does not publish, spend, contact leads,
 * assign people, or claim that an action has been completed.
 */
export function createGrowthPlan({ opportunities, startDate, horizonDays = 30 }) {
  if (!Array.isArray(opportunities)) {
    throw new TypeError("Opportunities must be an array.");
  }
  if (!validDate(startDate)) {
    throw new RangeError("startDate must be a valid YYYY-MM-DD date.");
  }
  if (!Number.isInteger(horizonDays) || horizonDays < 7 || horizonDays > 90) {
    throw new RangeError("horizonDays must be an integer between 7 and 90.");
  }

  opportunities.forEach(assertOpportunity);
  const seenRanks = new Set();
  opportunities.forEach(({ rank }) => {
    if (seenRanks.has(rank)) throw new RangeError("Opportunity ranks must be unique.");
    seenRanks.add(rank);
  });

  const ordered = [...opportunities].sort((a, b) =>
    PRIORITY_ORDER[a.priorityBand] - PRIORITY_ORDER[b.priorityBand] || a.rank - b.rank
  );

  const tasks = ordered.map((opportunity, index) => {
    const startOffset = Math.min(Math.floor(index / 2) * 5, horizonDays - 1);
    const dueOffset = Math.min(startOffset + 4, horizonDays - 1);
    return {
      id: `plan-task-${index + 1}`,
      opportunityTitle: opportunity.title.trim(),
      title: `Define and validate: ${opportunity.title.trim()}`,
      description: "Confirm the evidence, agree the intended outcome, name an owner and define a measure of success before execution.",
      priorityBand: opportunity.priorityBand,
      opportunityRank: opportunity.rank,
      startDate: addDays(startDate, startOffset),
      dueDate: addDays(startDate, dueOffset),
      status: "backlog",
      owner: null,
      successMeasure: null,
      requiresApproval: true
    };
  });

  return {
    title: `${horizonDays}-day growth plan`,
    startDate,
    endDate: addDays(startDate, horizonDays - 1),
    horizonDays,
    status: "draft",
    tasks
  };
}

export function validateGrowthPlan(plan) {
  const errors = [];
  if (!plan || typeof plan !== "object" || Array.isArray(plan)) {
    return { valid: false, errors: ["Plan must be an object."] };
  }
  if (typeof plan.title !== "string" || !plan.title.trim()) errors.push("A plan title is required.");
  if (!validDate(plan.startDate) || !validDate(plan.endDate)) errors.push("Plan dates must use YYYY-MM-DD.");
  if (!Number.isInteger(plan.horizonDays) || plan.horizonDays < 7 || plan.horizonDays > 90) {
    errors.push("Plan horizon must be between 7 and 90 days.");
  }
  if (plan.status !== "draft" && plan.status !== "active" && plan.status !== "completed") {
    errors.push("Plan status is invalid.");
  }
  if (!Array.isArray(plan.tasks)) {
    errors.push("Plan tasks must be an array.");
    return { valid: false, errors };
  }

  const ids = new Set();
  plan.tasks.forEach((task, index) => {
    if (!task || typeof task !== "object") {
      errors.push(`Task ${index + 1} must be an object.`);
      return;
    }
    if (typeof task.id !== "string" || !task.id.trim() || ids.has(task.id)) {
      errors.push(`Task ${index + 1} needs a unique id.`);
    } else ids.add(task.id);
    if (typeof task.title !== "string" || !task.title.trim()) errors.push(`Task ${index + 1} needs a title.`);
    if (!ALLOWED_STATUSES.has(task.status)) errors.push(`Task ${index + 1} has an invalid status.`);
    if (!validDate(task.startDate) || !validDate(task.dueDate) || task.dueDate < task.startDate) {
      errors.push(`Task ${index + 1} has an invalid date range.`);
    }
    if (task.owner !== null && typeof task.owner !== "string") errors.push(`Task ${index + 1} owner must be a name or null.`);
    if (task.successMeasure !== null && typeof task.successMeasure !== "string") {
      errors.push(`Task ${index + 1} successMeasure must be text or null.`);
    }
    if (task.requiresApproval !== true) errors.push(`Task ${index + 1} must retain its approval gate.`);
  });

  return { valid: errors.length === 0, errors };
}

export function updatePlanTask(plan, taskId, changes) {
  const current = validateGrowthPlan(plan);
  if (!current.valid) throw new TypeError(`Cannot edit an invalid plan: ${current.errors.join(" ")}`);
  if (!taskId || !changes || typeof changes !== "object" || Array.isArray(changes)) {
    throw new TypeError("A task id and changes object are required.");
  }
  const allowed = new Set(["title", "description", "startDate", "dueDate", "status", "owner", "successMeasure"]);
  const forbidden = Object.keys(changes).filter((key) => !allowed.has(key));
  if (forbidden.length) throw new RangeError(`Unsupported task fields: ${forbidden.join(", ")}.`);
  const index = plan.tasks.findIndex((task) => task.id === taskId);
  if (index < 0) throw new RangeError("Task was not found in this plan.");

  const tasks = plan.tasks.map((task, taskIndex) => taskIndex === index ? { ...task, ...changes } : task);
  const updated = { ...plan, tasks };
  const validation = validateGrowthPlan(updated);
  if (!validation.valid) throw new RangeError(validation.errors.join(" "));
  return updated;
}

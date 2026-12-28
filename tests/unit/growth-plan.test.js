import test from "node:test";
import assert from "node:assert/strict";
import {
  createGrowthPlan,
  updatePlanTask,
  validateGrowthPlan
} from "../../src/domain/growth-plan.js";

const opportunities = [
  { title: "Improve landing page clarity", priorityBand: "high", rank: 2 },
  { title: "Review local search coverage", priorityBand: "medium", rank: 1 }
];

test("creates a dated draft plan ordered by priority", () => {
  const plan = createGrowthPlan({ opportunities, startDate: "2027-01-01" });
  assert.equal(plan.status, "draft");
  assert.equal(plan.endDate, "2027-01-30");
  assert.equal(plan.tasks[0].opportunityTitle, "Improve landing page clarity");
  assert.equal(plan.tasks[0].status, "backlog");
  assert.equal(plan.tasks[0].owner, null);
  assert.equal(plan.tasks[0].requiresApproval, true);
  assert.deepEqual(validateGrowthPlan(plan), { valid: true, errors: [] });
});

test("rejects invalid horizons, duplicate ranks and malformed dates", () => {
  assert.throws(() => createGrowthPlan({ opportunities, startDate: "2027-01-01", horizonDays: 3 }), /horizonDays/);
  assert.throws(() => createGrowthPlan({ opportunities: [...opportunities, { ...opportunities[0], rank: 2 }], startDate: "2027-01-01" }), /unique/);
  assert.throws(() => createGrowthPlan({ opportunities, startDate: "not-a-date" }), /startDate/);\n  assert.throws(() => createGrowthPlan({ opportunities, startDate: "2027-02-30" }), /startDate/);
});

test("edits a task without dropping its approval gate", () => {
  const plan = createGrowthPlan({ opportunities, startDate: "2027-01-01" });
  const updated = updatePlanTask(plan, "plan-task-1", {
    title: "Rewrite the landing page proposition",
    status: "ready",
    owner: "Marketing lead",
    successMeasure: "Baseline and target conversion rate recorded"
  });
  assert.equal(updated.tasks[0].title, "Rewrite the landing page proposition");
  assert.equal(updated.tasks[0].status, "ready");
  assert.equal(updated.tasks[0].requiresApproval, true);
  assert.equal(plan.tasks[0].status, "backlog");
  assert.deepEqual(validateGrowthPlan(updated), { valid: true, errors: [] });
});

test("rejects edits that bypass approval or introduce invalid task state", () => {
  const plan = createGrowthPlan({ opportunities, startDate: "2027-01-01" });
  assert.throws(() => updatePlanTask(plan, "plan-task-1", { requiresApproval: false }), /Unsupported/);
  assert.throws(() => updatePlanTask(plan, "plan-task-1", { status: "published" }), /invalid status/i);
  assert.throws(() => updatePlanTask(plan, "missing", { status: "ready" }), /not found/i);
});

test("validates task identity, dates and approval requirements", () => {
  const plan = createGrowthPlan({ opportunities, startDate: "2027-01-01" });
  const invalid = {
    ...plan,
    tasks: [
      { ...plan.tasks[0], requiresApproval: false },
      { ...plan.tasks[1], id: plan.tasks[0].id, dueDate: "2026-12-01" }
    ]
  };
  const result = validateGrowthPlan(invalid);
  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /approval gate|unique id|date range/i);
});

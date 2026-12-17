import test from "node:test";
import assert from "node:assert/strict";
import { validateCourseContract, evaluateCourseReadiness } from "../../scripts/course-factory/course-contract.mjs";

function makeCourse() {
  const lesson = (id, title, type = "exercise") => ({
    id, title, objectives: ["Apply the concept in a practical situation"],
    sections: [
      { type: "lesson-text", title: "Core lesson", content: "A complete lesson explanation with examples and a practical walkthrough." },
      { type, title: type === "project" ? "Applied project" : "Practice", content: "Complete the task and submit your work." }
    ]
  });
  return {
    id: "marketing-systems-foundations",
    title: "Marketing Systems Foundations",
    summary: "Build a repeatable marketing operating system for a growing service business.",
    audience: "Founders and small business marketing teams",
    level: "beginner",
    language: "en",
    learning_outcomes: ["Map a customer journey", "Define a measurable offer", "Build a campaign plan"],
    modules: [
      { id: "strategy", title: "Strategy", lessons: [lesson("customer-journey", "Map the customer journey"), lesson("offer-design", "Design an offer")] },
      { id: "execution", title: "Execution", lessons: [lesson("campaign-planning", "Plan a campaign"), lesson("channel-selection", "Select channels")] },
      { id: "measurement", title: "Measurement", lessons: [lesson("measurement-basics", "Measure outcomes"), lesson("capstone", "Build the capstone", "project")] }
    ],
    pricing: { currency: "NGN", amount_minor: 2500000, model: "one-time" },
    instructor: { name: "River Ways Learning Studio", bio: "Practical marketing and business systems education." },
    completion_criteria: "Complete all modules and submit the applied project.",
    disclaimer: "Results depend on implementation and market conditions."
  };
}

test("accepts a structurally complete course contract", () => {
  assert.deepEqual(validateCourseContract(makeCourse()), { valid: true, errors: [] });
});

test("rejects invalid pricing and unsupported section types", () => {
  const course = makeCourse();
  course.pricing.amount_minor = 25.5;
  course.modules[0].lessons[0].sections[0].type = "magic";
  const result = validateCourseContract(course);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("amount_minor")));
  assert.ok(result.errors.some((error) => error.includes("unsupported")));
});

test("rejects duplicate module and lesson identifiers", () => {
  const course = makeCourse();
  course.modules[1].id = course.modules[0].id;
  course.modules[0].lessons[1].id = course.modules[0].lessons[0].id;
  const result = validateCourseContract(course);
  assert.ok(result.errors.some((error) => error.includes("modules[1].id must be unique")));
  assert.ok(result.errors.some((error) => error.includes("unique within its module")));
});

test("publication readiness requires authored depth, assessment, project and instructor details", () => {
  const course = makeCourse();
  assert.equal(evaluateCourseReadiness(course).ready, true);
  course.modules.pop();
  course.instructor.bio = "";
  const result = evaluateCourseReadiness(course);
  assert.equal(result.ready, false);
  assert.ok(result.blockers.some((blocker) => blocker.includes("three modules")));
  assert.ok(result.blockers.some((blocker) => blocker.includes("instructor biography")));
});

test("draft contracts can be valid without being publication ready", () => {
  const course = makeCourse();
  course.modules = [course.modules[0]];
  assert.equal(validateCourseContract(course).valid, true);
  assert.equal(evaluateCourseReadiness(course).ready, false);
});

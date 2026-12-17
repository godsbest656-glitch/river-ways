const LEVELS = new Set(["beginner", "intermediate", "advanced", "all-levels"]);
const PRICING_MODELS = new Set(["one-time", "subscription", "cohort"]);
const SECTION_TYPES = new Set(["lesson-text", "video-script", "slide-deck", "exercise", "quiz", "project", "download", "reading"]);
const SLUG = /^[a-z0-9][a-z0-9-]{2,63}$/;

function nonEmpty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function validateCourseContract(course) {
  const errors = [];
  if (!course || typeof course !== "object" || Array.isArray(course)) {
    return { valid: false, errors: ["Course must be an object"] };
  }

  for (const key of ["id", "title", "summary", "audience", "level", "language", "learning_outcomes", "modules", "pricing"]) {
    if (course[key] === undefined || course[key] === null || course[key] === "") errors.push(`Missing required field: ${key}`);
  }
  if (!SLUG.test(course.id ?? "")) errors.push("id must be a 3-64 character lowercase slug");
  if (!nonEmpty(course.title)) errors.push("title must be a non-empty string");
  if (!nonEmpty(course.summary) || course.summary.trim().length < 40) errors.push("summary must contain at least 40 characters");
  if (!nonEmpty(course.audience)) errors.push("audience must describe the intended learner");
  if (!LEVELS.has(course.level)) errors.push("level must be beginner, intermediate, advanced, or all-levels");
  if (!nonEmpty(course.language)) errors.push("language must be specified");

  if (!Array.isArray(course.learning_outcomes) || course.learning_outcomes.length === 0 || course.learning_outcomes.some((item) => !nonEmpty(item))) {
    errors.push("learning_outcomes must be a non-empty list of observable outcomes");
  }

  if (!Array.isArray(course.modules) || course.modules.length === 0) {
    errors.push("modules must contain at least one module");
  } else {
    const moduleIds = new Set();
    for (const [moduleIndex, module] of course.modules.entries()) {
      const prefix = `modules[${moduleIndex}]`;
      if (!module || typeof module !== "object") {
        errors.push(`${prefix} must be an object`);
        continue;
      }
      if (!SLUG.test(module.id ?? "")) errors.push(`${prefix}.id must be a valid slug`);
      if (moduleIds.has(module.id)) errors.push(`${prefix}.id must be unique`);
      moduleIds.add(module.id);
      if (!nonEmpty(module.title)) errors.push(`${prefix}.title is required`);
      if (!Array.isArray(module.lessons) || module.lessons.length === 0) {
        errors.push(`${prefix}.lessons must contain at least one lesson`);
        continue;
      }
      const lessonIds = new Set();
      for (const [lessonIndex, lesson] of module.lessons.entries()) {
        const lessonPrefix = `${prefix}.lessons[${lessonIndex}]`;
        if (!lesson || typeof lesson !== "object") {
          errors.push(`${lessonPrefix} must be an object`);
          continue;
        }
        if (!SLUG.test(lesson.id ?? "")) errors.push(`${lessonPrefix}.id must be a valid slug`);
        if (lessonIds.has(lesson.id)) errors.push(`${lessonPrefix}.id must be unique within its module`);
        lessonIds.add(lesson.id);
        if (!nonEmpty(lesson.title)) errors.push(`${lessonPrefix}.title is required`);
        if (!Array.isArray(lesson.objectives) || lesson.objectives.length === 0 || lesson.objectives.some((item) => !nonEmpty(item))) {
          errors.push(`${lessonPrefix}.objectives must be a non-empty list`);
        }
        if (!Array.isArray(lesson.sections) || lesson.sections.length === 0) {
          errors.push(`${lessonPrefix}.sections must contain at least one authored section`);
          continue;
        }
        for (const [sectionIndex, section] of lesson.sections.entries()) {
          const sectionPrefix = `${lessonPrefix}.sections[${sectionIndex}]`;
          if (!section || !SECTION_TYPES.has(section.type)) {
            errors.push(`${sectionPrefix}.type is unsupported`);
            continue;
          }
          if (!nonEmpty(section.title)) errors.push(`${sectionPrefix}.title is required`);
          if (!nonEmpty(section.content) && !nonEmpty(section.asset_ref)) {
            errors.push(`${sectionPrefix} needs authored content or an asset_ref`);
          }
          if (section.type === "quiz" && (!Array.isArray(section.questions) || section.questions.length === 0)) {
            errors.push(`${sectionPrefix}.questions must contain at least one question`);
          }
        }
      }
    }
  }

  const pricing = course.pricing;
  if (!pricing || typeof pricing !== "object") {
    errors.push("pricing must be an object");
  } else {
    if (!/^[A-Z]{3}$/.test(pricing.currency ?? "")) errors.push("pricing.currency must be a three-letter uppercase currency code");
    if (!Number.isSafeInteger(pricing.amount_minor) || pricing.amount_minor < 0) errors.push("pricing.amount_minor must be a non-negative integer in minor currency units");
    if (!PRICING_MODELS.has(pricing.model)) errors.push("pricing.model must be one-time, subscription, or cohort");
  }

  return { valid: errors.length === 0, errors };
}

export function evaluateCourseReadiness(course) {
  const validation = validateCourseContract(course);
  const blockers = [...validation.errors];
  if (!validation.valid) return { ready: false, blockers };

  if (course.learning_outcomes.length < 3) blockers.push("Add at least three observable learning outcomes");
  if (course.modules.length < 3) blockers.push("A publishable course needs at least three modules");

  let lessonCount = 0;
  let hasAssessment = false;
  let hasProject = false;
  for (const [moduleIndex, module] of course.modules.entries()) {
    if (module.lessons.length < 2) blockers.push(`Module ${moduleIndex + 1} needs at least two lessons`);
    for (const lesson of module.lessons) {
      lessonCount += 1;
      const types = lesson.sections.map((section) => section.type);
      if (types.includes("quiz") || types.includes("exercise")) hasAssessment = true;
      if (types.includes("project")) hasProject = true;
      if (!types.includes("lesson-text") && !types.includes("video-script")) {
        blockers.push(`Lesson "${lesson.title}" needs a lesson text or video script`);
      }
    }
  }
  if (lessonCount < 6) blockers.push("A publishable course needs at least six lessons");
  if (!hasAssessment) blockers.push("Add at least one quiz or practical exercise");
  if (!hasProject) blockers.push("Add at least one applied project");

  if (!nonEmpty(course.instructor?.name)) blockers.push("Add an identified instructor or author");
  if (!nonEmpty(course.instructor?.bio)) blockers.push("Add an instructor biography or relevant credentials");
  if (!nonEmpty(course.completion_criteria)) blockers.push("Define how learners complete the course");
  if (!nonEmpty(course.disclaimer)) blockers.push("Add any relevant limitations, prerequisites or professional disclaimers");

  return { ready: blockers.length === 0, blockers };
}

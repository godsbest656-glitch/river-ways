import path from "node:path";

const REQUIRED = ["id", "objective", "scope", "acceptance", "risk"];

export function validateTaskContract(task) {
  const errors = [];
  if (!task || typeof task !== "object" || Array.isArray(task)) {
    return { valid: false, errors: ["Task must be an object"] };
  }
  for (const key of REQUIRED) {
    if (task[key] === undefined || task[key] === null || task[key] === "") errors.push(`Missing required field: ${key}`);
  }
  if (typeof task.id !== "string" || !/^[a-z0-9][a-z0-9-]{2,63}$/.test(task.id)) errors.push("id must be a 3-64 character lowercase slug");
  if (typeof task.objective !== "string" || task.objective.trim().length < 12) errors.push("objective must explain the intended outcome");
  if (!task.scope || !Array.isArray(task.scope.paths) || task.scope.paths.length === 0) errors.push("scope.paths must contain at least one repository-relative path");
  if (task.scope?.paths) {
    for (const value of task.scope.paths) {
      if (typeof value !== "string" || !value.trim()) { errors.push("scope paths must be non-empty strings"); continue; }
      const normalized = path.posix.normalize(value.replaceAll("\\", "/"));
      if (path.posix.isAbsolute(normalized) || normalized === ".." || normalized.startsWith("../") || normalized.includes("/../")) errors.push(`Unsafe scope path: ${value}`);
    }
  }
  if (!Array.isArray(task.acceptance) || task.acceptance.length === 0 || task.acceptance.some((item) => typeof item !== "string" || !item.trim())) errors.push("acceptance must be a non-empty list of testable statements");
  if (!["low", "medium", "high", "critical"].includes(task.risk)) errors.push("risk must be low, medium, high, or critical");
  if (task.stop_conditions !== undefined && (!Array.isArray(task.stop_conditions) || task.stop_conditions.some((item) => typeof item !== "string"))) errors.push("stop_conditions must be a list of strings");
  return { valid: errors.length === 0, errors };
}

export function assertTaskContract(task) {
  const result = validateTaskContract(task);
  if (!result.valid) throw new Error(`Invalid task contract: ${result.errors.join("; ")}`);
  return task;
}

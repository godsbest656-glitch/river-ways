import { createHash, randomUUID } from "node:crypto";
import path from "node:path";

const SENSITIVE_ACTIONS = new Set(["external_write", "destructive", "production_deploy", "secret_access"]);
const ACTIONS = new Set(["read", "write", ...SENSITIVE_ACTIONS]);

const consumedApprovals = new Set();\n\nfunction digest(value) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

function isWithinScope(target, allowed) {
  const normalized = path.posix.normalize(String(target).replaceAll("\\", "/"));
  if (path.posix.isAbsolute(normalized) || normalized === ".." || normalized.startsWith("../")) return false;
  return allowed.some((root) => {
    const base = path.posix.normalize(String(root).replaceAll("\\", "/")).replace(/\/$/, "");
    return normalized === base || normalized.startsWith(base + "/");
  });
}

export function evaluateAction({ action, target, task, approval }) {
  if (!ACTIONS.has(action)) return { allowed: false, reason: "Unknown action" };
  if (action === "read") {
    return isWithinScope(target, task.scope.paths)
      ? { allowed: true, reason: "Read is within task scope" }
      : { allowed: false, reason: "Read target is outside task scope" };
  }
  if (action === "write") {
    if (!isWithinScope(target, task.scope.paths)) return { allowed: false, reason: "Write target is outside task scope" };
    if (task.risk === "critical") return { allowed: false, reason: "Critical-risk tasks cannot write through the default agent policy" };
    return { allowed: true, reason: "Write is within task scope" };
  }
  if (action === "production_deploy") return { allowed: false, reason: "Production deployment is owner-controlled and unavailable to agents" };
  if (!approval) return { allowed: false, requiresApproval: true, reason: "Owner approval required" };
  return { allowed: false, requiresApproval: true, reason: "Approval must be verified and consumed with consumeApproval" };
}

export function issueApproval({ action, target, payload, approver, expiresAt = Date.now() + 5 * 60_000 }) {
  if (!SENSITIVE_ACTIONS.has(action)) throw new Error("Approval receipts are only for sensitive actions");
  if (typeof approver !== "string" || !approver.trim()) throw new Error("An identified approver is required");
  const requestHash = digest({ action, target, payload });
  return Object.freeze({
    id: randomUUID(),
    action,
    target,
    requestHash,
    approver: approver.trim(),
    expiresAt,
    consumed: false
  });
}

export function consumeApproval(receipt, { action, target, payload, now = Date.now() }) {
  if (!receipt || receipt.consumed || consumedApprovals.has(receipt.id)) return { valid: false, reason: "Approval is missing or already consumed" };
  if (now > receipt.expiresAt) return { valid: false, reason: "Approval has expired" };
  if (receipt.action !== action || receipt.target !== target || receipt.requestHash !== digest({ action, target, payload })) {
    return { valid: false, reason: "Approval does not match this exact operation" };
  }
  consumedApprovals.add(receipt.id);\n  return { valid: true, receipt: Object.freeze({ ...receipt, consumed: true }) };
}

import fs from "node:fs/promises";
import path from "node:path";

const SECRET_KEY = /(authorization|api[_-]?key|password|secret|token|cookie)/i;
const SECRET_VALUE = /(bearer\s+)[a-z0-9._~+\/-]+/gi;

function redact(value, key = "") {
  if (SECRET_KEY.test(key)) return "[REDACTED]";
  if (typeof value === "string") return value.replace(SECRET_VALUE, "$1[REDACTED]");
  if (Array.isArray(value)) return value.map((item) => redact(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([childKey, childValue]) => [childKey, redact(childValue, childKey)]));
  }
  return value;
}

export async function appendTrace(file, event) {
  if (!event || typeof event !== "object" || !event.task_id || !event.type) throw new Error("Trace event requires task_id and type");
  const record = {
    timestamp: event.timestamp || new Date().toISOString(),
    task_id: event.task_id,
    type: event.type,
    ...redact(event)
  };
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.appendFile(file, JSON.stringify(record) + "\n", { encoding: "utf8", mode: 0o600 });
  return record;
}

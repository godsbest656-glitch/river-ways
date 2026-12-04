import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { validateTaskContract } from "../../scripts/agent-system/task-contract.mjs";
import { evaluateAction, issueApproval, consumeApproval } from "../../scripts/agent-system/policy-firewall.mjs";
import { appendTrace } from "../../scripts/agent-system/trace-writer.mjs";

const task = {
  id: "build-service-page",
  objective: "Improve the service page conversion journey",
  scope: { paths: ["src/", "tests/"] },
  acceptance: ["Build passes", "Mobile journey passes"],
  risk: "medium"
};

test("accepts a complete scoped task contract", () => {
  assert.deepEqual(validateTaskContract(task), { valid: true, errors: [] });
});

test("rejects path traversal and missing acceptance criteria", () => {
  const result = validateTaskContract({ ...task, scope: { paths: ["../secrets"] }, acceptance: [] });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("Unsafe scope path")));
});

test("allows scoped writes and rejects out-of-scope writes", () => {
  assert.equal(evaluateAction({ action: "write", target: "src/App.jsx", task }).allowed, true);
  assert.equal(evaluateAction({ action: "write", target: "functions/api/contact.js", task }).allowed, false);
});

test("never grants agents production deployment authority", () => {
  const result = evaluateAction({ action: "production_deploy", target: "main", task });
  assert.equal(result.allowed, false);
});

test("approval receipt is bound to exact request, expires and is single-use", () => {
  const payload = { version: "abc123", change: "rotate setting" };
  const receipt = issueApproval({ action: "external_write", target: "provider/config", payload, approver: "owner", expiresAt: 5000 });
  assert.equal(consumeApproval(receipt, { action: "external_write", target: "provider/config", payload, now: 4000 }).valid, true);\n  assert.equal(consumeApproval(receipt, { action: "external_write", target: "provider/config", payload, now: 4000 }).valid, false);
  assert.equal(consumeApproval(receipt, { action: "external_write", target: "provider/config", payload: { ...payload, version: "changed" }, now: 4000 }).valid, false);
  assert.equal(consumeApproval(receipt, { action: "external_write", target: "provider/config", payload, now: 6000 }).valid, false);
});

test("writes JSONL traces and redacts secrets", async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "river-ways-trace-"));
  const file = path.join(directory, "trace.jsonl");
  await appendTrace(file, { task_id: "build-service-page", type: "tool_call", tool: "read_file", api_key: "never-log-this", note: "Bearer abc.def.ghi" });
  const lines = (await fs.readFile(file, "utf8")).trim().split("\n");
  const record = JSON.parse(lines[0]);
  assert.equal(record.api_key, "[REDACTED]");
  assert.match(record.note, /Bearer \[REDACTED\]/);
  await fs.rm(directory, { recursive: true, force: true });
});

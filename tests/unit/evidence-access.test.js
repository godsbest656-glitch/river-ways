import test from "node:test";
import assert from "node:assert/strict";
import { registerEvidenceForWorkspace } from "../../src/domain/evidence-access.js";

const workspace = {
  id: "workspace-001",
  organisationId: "org-001",
  name: "Northstar",
  status: "active"
};
const membership = {
  userId: "user-001",
  organisationId: "org-001",
  workspaceId: "workspace-001",
  role: "member"
};
const input = {
  id: "evidence-001",
  sourceType: "website_url",
  url: "https://example.com",
  capturedAt: "2026-12-28T12:00:00.000Z",
  workspaceId: "attacker-selected-workspace"
};

test("derives workspace scope from the server-resolved workspace, not request data", () => {
  const result = registerEvidenceForWorkspace({
    input,
    workspace,
    membership,
    userId: "user-001",
    receivedAt: "2026-12-28T12:05:00.000Z"
  });
  assert.equal(result.workspaceId, "workspace-001");
  assert.equal(result.receivedAt, "2026-12-28T12:05:00.000Z");
});

test("rejects a user from another organisation", () => {
  assert.throws(() => registerEvidenceForWorkspace({
    input,
    workspace,
    membership: { ...membership, organisationId: "org-elsewhere" },
    userId: "user-001",
    receivedAt: "2026-12-28T12:05:00.000Z"
  }), (error) => error.code === "WORKSPACE_FORBIDDEN");
});

test("rejects viewers from writing evidence", () => {
  assert.throws(() => registerEvidenceForWorkspace({
    input,
    workspace,
    membership: { ...membership, role: "viewer" },
    userId: "user-001",
    receivedAt: "2026-12-28T12:05:00.000Z"
  }), (error) => error.code === "WORKSPACE_FORBIDDEN");
});

test("rejects an absent or mismatched authenticated actor", () => {
  assert.throws(() => registerEvidenceForWorkspace({
    input,
    workspace,
    membership,
    userId: "different-user",
    receivedAt: "2026-12-28T12:05:00.000Z"
  }), (error) => error.code === "WORKSPACE_FORBIDDEN");
});

test("requires server-controlled receipt timestamp", () => {
  assert.throws(() => registerEvidenceForWorkspace({
    input, workspace, membership, userId: "user-001", receivedAt: "now"
  }), /receivedAt/);
});

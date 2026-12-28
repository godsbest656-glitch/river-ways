import test from "node:test";
import assert from "node:assert/strict";
import {
  createWorkspace,
  hasWorkspacePermission,
  validateBusinessProfile
} from "../../src/domain/workspace.js";

const workspace = createWorkspace({
  id: "workspace-001",
  organisationId: "org-001",
  name: "Northstar Growth",
  createdAt: "2026-12-28T12:00:00.000Z"
});

test("creates a workspace with explicit organisation ownership", () => {
  assert.deepEqual(workspace, {
    id: "workspace-001",
    organisationId: "org-001",
    name: "Northstar Growth",
    createdAt: "2026-12-28T12:00:00.000Z",
    status: "active"
  });
  assert.throws(() => createWorkspace({ id: "x", organisationId: "", name: "Test", createdAt: "2026-12-28" }), /Organisation id/);
});

test("enforces both workspace and organisation membership scope", () => {
  const member = {
    userId: "user-001",
    organisationId: "org-001",
    workspaceId: "workspace-001",
    role: "member"
  };
  assert.equal(hasWorkspacePermission({ workspace, membership: member, userId: "user-001", permission: "workspace:read" }), true);
  assert.equal(hasWorkspacePermission({ workspace, membership: member, userId: "someone-else", permission: "workspace:read" }), false);
  assert.equal(hasWorkspacePermission({ workspace, membership: member, userId: "user-001", permission: "members:manage" }), false);
  assert.equal(hasWorkspacePermission({
    workspace,
    userId: "user-001",
    membership: { ...member, organisationId: "org-elsewhere" },
    permission: "workspace:read"
  }), false);
  assert.equal(hasWorkspacePermission({
    workspace,
    userId: "user-001",
    membership: { ...member, workspaceId: "workspace-other" },
    permission: "workspace:read"
  }), false);
  assert.equal(hasWorkspacePermission({
    workspace,
    userId: "user-001",
    membership: { ...member, role: "superuser" },
    permission: "workspace:read"
  }), false);
});

test("validates a business profile without requiring unavailable integrations", () => {
  assert.deepEqual(validateBusinessProfile({
    businessName: "Northstar Foods",
    website: "https://example.com",
    market: "Lagos",
    offer: "Fresh food delivery",
    audience: "Busy professionals",
    goals: ["Increase qualified enquiries"],
    channels: ["Website", "Instagram"],
    constraints: ["Limited production capacity"]
  }), { valid: true, errors: [] });
  assert.deepEqual(validateBusinessProfile({ businessName: "Northstar Foods" }), { valid: true, errors: [] });
});

test("rejects unsafe website schemes and malformed profile fields", () => {
  const result = validateBusinessProfile({
    businessName: "Northstar Foods",
    website: "javascript:alert(1)",
    goals: "more sales",
    channels: [42]
  });
  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /HTTP or HTTPS|goals|channels/);
});

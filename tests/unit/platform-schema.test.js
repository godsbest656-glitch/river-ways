import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const migration = await readFile(
  new URL("../../migrations/0001_platform_foundation.sql", import.meta.url),
  "utf8"
);

test("creates the initial platform tables", () => {
  for (const table of [
    "organisations",
    "users",
    "organisation_memberships",
    "workspaces",
    "workspace_memberships",
    "business_profiles",
    "evidence_items",
    "audit_events"
  ]) {
    assert.match(migration, new RegExp(`CREATE TABLE ${table}\\s*\\(`, "i"));
  }
});

test("workspace membership is constrained to the same organisation as its workspace", () => {
  assert.match(
    migration,
    /FOREIGN KEY \(workspace_id, organisation_id\)\s+REFERENCES workspaces\(id, organisation_id\)/i
  );
});

test("workspace-owned business and evidence records carry composite tenant foreign keys", () => {
  const matches = migration.match(/FOREIGN KEY \(workspace_id, organisation_id\)[\s\S]{0,100}?REFERENCES workspaces\(id, organisation_id\)/gi) ?? [];
  assert.ok(matches.length >= 3, "membership, business profile, evidence and audit scope must be tenant-bound");
});

test("roles and evidence states are constrained at the database boundary", () => {
  assert.match(migration, /role IN \('owner', 'admin', 'member', 'viewer'\)/);
  assert.match(migration, /'pending_review', 'accepted', 'rejected', 'archived'/);
  assert.match(migration, /'untrusted', 'reviewed'/);
});

test("indexes support tenant-scoped membership, evidence and audit queries", () => {
  for (const index of [
    "idx_workspace_memberships_user",
    "idx_workspaces_org",
    "idx_evidence_workspace_received",
    "idx_audit_workspace_time",
    "idx_audit_org_time"
  ]) {
    assert.match(migration, new RegExp(`CREATE INDEX ${index}\\b`, "i"));
  }
});

test("migration does not introduce credential or secret storage", () => {
  assert.doesNotMatch(migration, /password_hash|refresh_token|access_token|api_secret/i);
});

test("workspace members and mutating actors must belong to the same organisation", () => {
  assert.match(
    migration,
    /FOREIGN KEY \(organisation_id, user_id\)\s+REFERENCES organisation_memberships\(organisation_id, user_id\)/i
  );
  assert.match(
    migration,
    /FOREIGN KEY \(organisation_id, actor_user_id\)\s+REFERENCES organisation_memberships\(organisation_id, user_id\)/i
  );
  assert.match(
    migration,
    /FOREIGN KEY \(organisation_id, created_by\)\s+REFERENCES organisation_memberships\(organisation_id, user_id\)/i
  );
});

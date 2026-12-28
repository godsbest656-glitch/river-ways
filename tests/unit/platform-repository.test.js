import test from "node:test";
import assert from "node:assert/strict";
import {
  resolveWorkspaceAccess,
  readBusinessProfile,
  saveBusinessProfile,
  saveEvidenceMetadata
} from "../../src/server/platform-repository.js";

const accessRow = {
  workspace_id: "workspace-a",
  organisation_id: "org-a",
  workspace_name: "Northstar",
  user_id: "user-a",
  role: "owner",
  workspace_membership_status: "active"
};

class FakeStatement {
  constructor(db, sql) {
    this.db = db;
    this.sql = sql;
    this.values = [];
  }
  bind(...values) {
    this.values = values;
    return this;
  }
  async first() {
    this.db.queries.push({ sql: this.sql, values: this.values });
    if (this.db.denyWorkspace) return null;
    if (this.sql.includes("FROM workspaces w")) return this.db.accessRow;
    if (this.sql.includes("FROM business_profiles")) return this.db.profileRow;
    return null;
  }
}

class FakeD1 {
  constructor({ role = "owner", denyWorkspace = false, profileRow = null } = {}) {
    this.accessRow = { ...accessRow, role };
    this.denyWorkspace = denyWorkspace;
    this.profileRow = profileRow;
    this.queries = [];
    this.batches = [];
  }
  prepare(sql) {
    return new FakeStatement(this, sql);
  }
  async batch(statements) {
    this.batches.push(statements);
    return statements.map(() => ({ success: true, meta: { changes: 1 } }));
  }
}

const fixedNow = () => "2026-12-28T15:00:00.000Z";
const ids = (() => {
  let next = 0;
  return () => `generated-${++next}`;
})();

test("resolves workspace access using active tenant-scoped membership query", async () => {
  const db = new FakeD1();
  const result = await resolveWorkspaceAccess({ db, userId: "user-a", workspaceId: "workspace-a" });
  assert.equal(result.workspace.organisationId, "org-a");
  assert.equal(result.membership.workspaceId, "workspace-a");
  assert.equal(db.queries[0].values[0], "user-a");
  assert.match(db.queries[0].sql, /om\.status = 'active'/);
  assert.match(db.queries[0].sql, /wm\.status = 'active'/);
});

test("does not reveal workspaces when active membership resolution fails", async () => {
  const db = new FakeD1({ denyWorkspace: true });
  await assert.rejects(
    resolveWorkspaceAccess({ db, userId: "user-b", workspaceId: "workspace-a" }),
    (error) => error.code === "WORKSPACE_NOT_FOUND" && error.status === 404
  );
});

test("saves business profile and audit event together in one D1 batch", async () => {
  const db = new FakeD1({
    profileRow: {
      id: "profile-a",
      business_name: "Northstar Foods",
      website_url: "https://example.com",
      market: "Lagos",
      offer: "Food delivery",
      audience: "Busy professionals",
      goals_json: '["More enquiries"]',
      channels_json: '["Website"]',
      constraints_json: "[]",
      version: 1,
      created_at: fixedNow(),
      updated_at: fixedNow()
    }
  });
  const profile = await saveBusinessProfile({
    db,
    userId: "user-a",
    workspaceId: "workspace-a",
    profile: {
      businessName: "Northstar Foods",
      website: "https://example.com",
      market: "Lagos",
      offer: "Food delivery",
      audience: "Busy professionals",
      goals: ["More enquiries"],
      channels: ["Website"]
    },
    now: fixedNow,
    idFactory: ids
  });
  assert.equal(db.batches.length, 1);
  assert.equal(db.batches[0].length, 2);
  assert.match(db.batches[0][0].sql, /ON CONFLICT\(workspace_id\) DO UPDATE/);
  assert.match(db.batches[0][1].sql, /INSERT INTO audit_events/);
  assert.equal(profile.businessName, "Northstar Foods");
  assert.equal(profile.organisationId, "org-a");
  assert.deepEqual(profile.goals, ["More enquiries"]);
});

test("viewer cannot save profile and no database batch is written", async () => {
  const db = new FakeD1({ role: "viewer" });
  await assert.rejects(
    saveBusinessProfile({
      db, userId: "user-a", workspaceId: "workspace-a",
      profile: { businessName: "Northstar" },
      now: fixedNow, idFactory: ids
    }),
    (error) => error.code === "WORKSPACE_FORBIDDEN" && error.status === 403
  );
  assert.equal(db.batches.length, 0);
});

test("registers evidence as untrusted metadata and audits in the same batch", async () => {
  const db = new FakeD1();
  const item = await saveEvidenceMetadata({
    db,
    userId: "user-a",
    workspaceId: "workspace-a",
    input: {
      sourceType: "manual_note",
      title: "Campaign notes",
      excerpt: "A note from the customer.",
      capturedAt: "2026-12-28T14:00:00.000Z"
    },
    now: fixedNow,
    idFactory: ids
  });
  assert.equal(item.workspaceId, "workspace-a");
  assert.equal(item.organisationId, "org-a");
  assert.equal(item.status, "pending_review");
  assert.equal(item.trust, "untrusted");
  assert.equal(db.batches.length, 1);
  assert.equal(db.batches[0].length, 2);
  assert.match(db.batches[0][0].sql, /INSERT INTO evidence_items/);
  assert.match(db.batches[0][1].sql, /INSERT INTO audit_events/);
});

test("invalid evidence and missing actor are rejected before writes", async () => {
  const db = new FakeD1();
  await assert.rejects(
    saveEvidenceMetadata({
      db, userId: "user-a", workspaceId: "workspace-a",
      input: { sourceType: "manual_note", capturedAt: "bad" },
      now: fixedNow, idFactory: ids
    }),
    /capturedAt/
  );
  await assert.rejects(
    resolveWorkspaceAccess({ db, userId: "", workspaceId: "workspace-a" }),
    (error) => error.code === "UNAUTHENTICATED"
  );
  assert.equal(db.batches.length, 0);
});

test("reads business profile only inside the resolved workspace and organisation", async () => {
  const db = new FakeD1({
    profileRow: {
      id: "profile-a",
      business_name: "Northstar Foods",
      website_url: null,
      market: null,
      offer: null,
      audience: null,
      goals_json: "[]",
      channels_json: "[]",
      constraints_json: "[]",
      version: 1,
      created_at: fixedNow(),
      updated_at: fixedNow()
    }
  });
  const profile = await readBusinessProfile({ db, userId: "user-a", workspaceId: "workspace-a" });
  const query = db.queries.find((entry) => entry.sql.includes("FROM business_profiles"));
  assert.deepEqual(query.values, ["workspace-a", "org-a"]);
  assert.equal(profile.businessName, "Northstar Foods");
});

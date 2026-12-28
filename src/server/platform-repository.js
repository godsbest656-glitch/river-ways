import { hasWorkspacePermission, validateBusinessProfile } from "../domain/workspace.js";
import { registerEvidenceForWorkspace } from "../domain/evidence-access.js";

const WORKSPACE_ACCESS_SQL = `
  SELECT
    w.id AS workspace_id,
    w.organisation_id,
    w.name AS workspace_name,
    wm.user_id,
    wm.role,
    wm.status AS workspace_membership_status
  FROM workspaces w
  JOIN organisations o
    ON o.id = w.organisation_id AND o.status = 'active'
  JOIN organisation_memberships om
    ON om.organisation_id = w.organisation_id
   AND om.user_id = ?
   AND om.status = 'active'
  JOIN workspace_memberships wm
    ON wm.workspace_id = w.id
   AND wm.organisation_id = w.organisation_id
   AND wm.user_id = ?
   AND wm.status = 'active'
  WHERE w.id = ? AND w.status = 'active'
  LIMIT 1
`;

function repositoryError(message, code, status = 400) {
  const error = new Error(message);
  error.code = code;
  error.status = status;
  return error;
}

function requireDatabase(db) {
  if (!db || typeof db.prepare !== "function" || typeof db.batch !== "function") {
    throw new TypeError("A D1-compatible database binding is required.");
  }
}

function requireActor(userId) {
  if (typeof userId !== "string" || !userId.trim() || userId.length > 100) {
    throw repositoryError("Authenticated user context is required.", "UNAUTHENTICATED", 401);
  }
}

function timestamp(value) {
  const result = value ?? new Date().toISOString();
  if (typeof result !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(result) || Number.isNaN(Date.parse(result))) {
    throw new TypeError("A UTC ISO 8601 timestamp is required.");
  }
  return result;
}

function identifier(factory, label) {
  const value = factory();
  if (typeof value !== "string" || !value.trim() || value.length > 100) {
    throw new TypeError(`${label} factory must return a non-empty string of at most 100 characters.`);
  }
  return value;
}

async function resolveContext(db, userId, workspaceId) {
  requireDatabase(db);
  requireActor(userId);
  if (typeof workspaceId !== "string" || !workspaceId.trim() || workspaceId.length > 100) {
    throw repositoryError("Workspace was not found.", "WORKSPACE_NOT_FOUND", 404);
  }
  const row = await db.prepare(WORKSPACE_ACCESS_SQL)
    .bind(userId, userId, workspaceId)
    .first();
  if (!row) throw repositoryError("Workspace was not found.", "WORKSPACE_NOT_FOUND", 404);

  const workspace = {
    id: row.workspace_id,
    organisationId: row.organisation_id,
    name: row.workspace_name,
    status: "active"
  };
  const membership = {
    userId: row.user_id,
    organisationId: row.organisation_id,
    workspaceId: row.workspace_id,
    role: row.role
  };
  return { workspace, membership };
}

function auditStatement(db, { id, organisationId, workspaceId, userId, eventType, subjectType, subjectId, at }) {
  return db.prepare(`
    INSERT INTO audit_events
      (id, organisation_id, workspace_id, actor_user_id, event_type,
       subject_type, subject_id, outcome, details_json, occurred_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'success', '{}', ?)
  `).bind(id, organisationId, workspaceId, userId, eventType, subjectType, subjectId, at);
}

/**
 * D1 repository boundary. userId must come from a verified server session,
 * never from a request body, query parameter or browser-controlled header.
 * Workspace and membership are resolved together on every operation.
 */
export async function resolveWorkspaceAccess({ db, userId, workspaceId }) {
  return resolveContext(db, userId, workspaceId);
}

export async function readBusinessProfile({ db, userId, workspaceId }) {
  const { workspace } = await resolveContext(db, userId, workspaceId);
  const row = await db.prepare(`
    SELECT id, business_name, website_url, market, offer, audience,
           goals_json, channels_json, constraints_json, version,
           created_at, updated_at
    FROM business_profiles
    WHERE workspace_id = ? AND organisation_id = ?
    LIMIT 1
  `).bind(workspace.id, workspace.organisationId).first();

  if (!row) return null;
  return {
    id: row.id,
    workspaceId: workspace.id,
    organisationId: workspace.organisationId,
    businessName: row.business_name,
    website: row.website_url,
    market: row.market,
    offer: row.offer,
    audience: row.audience,
    goals: JSON.parse(row.goals_json),
    channels: JSON.parse(row.channels_json),
    constraints: JSON.parse(row.constraints_json),
    version: row.version,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export async function saveBusinessProfile({
  db,
  userId,
  workspaceId,
  profile,
  now = () => new Date().toISOString(),
  idFactory = () => crypto.randomUUID()
}) {
  const { workspace, membership } = await resolveContext(db, userId, workspaceId);
  if (!hasWorkspacePermission({ workspace, membership, userId, permission: "workspace:write" })) {
    throw repositoryError("You cannot edit this workspace.", "WORKSPACE_FORBIDDEN", 403);
  }
  const validation = validateBusinessProfile(profile);
  if (!validation.valid) {
    throw repositoryError(validation.errors.join(" "), "INVALID_BUSINESS_PROFILE", 422);
  }

  const at = timestamp(now());
  const profileId = identifier(idFactory, "Profile ID");
  const auditId = identifier(idFactory, "Audit ID");
  const goals = JSON.stringify(profile.goals ?? []);
  const channels = JSON.stringify(profile.channels ?? []);
  const constraints = JSON.stringify(profile.constraints ?? []);

  const write = db.prepare(`
    INSERT INTO business_profiles
      (id, organisation_id, workspace_id, business_name, website_url,
       market, offer, audience, goals_json, channels_json, constraints_json,
       version, created_by, updated_by, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)
    ON CONFLICT(workspace_id) DO UPDATE SET
      business_name = excluded.business_name,
      website_url = excluded.website_url,
      market = excluded.market,
      offer = excluded.offer,
      audience = excluded.audience,
      goals_json = excluded.goals_json,
      channels_json = excluded.channels_json,
      constraints_json = excluded.constraints_json,
      version = business_profiles.version + 1,
      updated_by = excluded.updated_by,
      updated_at = excluded.updated_at
  `).bind(
    profileId, workspace.organisationId, workspace.id,
    profile.businessName.trim(), profile.website || null,
    profile.market || null, profile.offer || null, profile.audience || null,
    goals, channels, constraints, userId, userId, at, at
  );
  const audit = auditStatement(db, {
    id: auditId,
    organisationId: workspace.organisationId,
    workspaceId: workspace.id,
    userId,
    eventType: "business_profile.saved",
    subjectType: "business_profile",
    subjectId: workspace.id,
    at
  });
  await db.batch([write, audit]);
  return readBusinessProfile({ db, userId, workspaceId });
}

export async function saveEvidenceMetadata({
  db,
  userId,
  workspaceId,
  input,
  now = () => new Date().toISOString(),
  idFactory = () => crypto.randomUUID()
}) {
  const { workspace, membership } = await resolveContext(db, userId, workspaceId);
  const receivedAt = timestamp(now());
  const evidenceId = identifier(idFactory, "Evidence ID");
  const auditId = identifier(idFactory, "Audit ID");
  let item;
  try {
    item = registerEvidenceForWorkspace({
      input: { ...input, id: evidenceId },
      workspace,
      membership,
      userId,
      receivedAt
    });
  } catch (error) {
    if (error instanceof TypeError || error instanceof RangeError) {
      throw repositoryError(error.message, "INVALID_EVIDENCE", 422);
    }
    throw error;
  }
  const title = item.title ||
    (item.provenance.url ? new URL(item.provenance.url).hostname : null) ||
    item.provenance.fileName ||
    (item.sourceType === "manual_note" ? "Manual note" : "Analytics export");
  const createdAt = receivedAt;

  const write = db.prepare(`
    INSERT INTO evidence_items
      (id, organisation_id, workspace_id, source_type, title, status, trust,
       provenance_json, captured_at, received_at, created_by, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 'pending_review', 'untrusted', ?, ?, ?, ?, ?, ?)
  `).bind(
    item.id, workspace.organisationId, workspace.id, item.sourceType,
    title.slice(0, 240), JSON.stringify(item.provenance), item.capturedAt,
    receivedAt, userId, createdAt, createdAt
  );
  const audit = auditStatement(db, {
    id: auditId,
    organisationId: workspace.organisationId,
    workspaceId: workspace.id,
    userId,
    eventType: "evidence.registered",
    subjectType: "evidence_item",
    subjectId: item.id,
    at: receivedAt
  });
  await db.batch([write, audit]);
  return {
    ...item,
    organisationId: workspace.organisationId,
    title,
    status: "pending_review",
    trust: "untrusted"
  };
}

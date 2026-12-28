-- River Ways platform foundation
-- SQLite / Cloudflare D1-compatible. Apply only after selecting and provisioning
-- the target database. This migration creates schema; it does not provision it.
PRAGMA foreign_keys = ON;

CREATE TABLE organisations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 160),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'closed')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
) STRICT;

-- Identity is supplied by an external authentication provider. Never store
-- passwords, session tokens, OAuth refresh tokens or API secrets in this table.
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  identity_issuer TEXT NOT NULL,
  identity_subject TEXT NOT NULL,
  email TEXT,
  display_name TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (identity_issuer, identity_subject)
) STRICT;

CREATE TABLE organisation_memberships (
  id TEXT PRIMARY KEY,
  organisation_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'member', 'viewer')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'invited', 'suspended', 'removed')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (organisation_id, user_id),
  UNIQUE (id, organisation_id),
  FOREIGN KEY (organisation_id) REFERENCES organisations(id) ON DELETE RESTRICT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
) STRICT;

CREATE TABLE workspaces (
  id TEXT PRIMARY KEY,
  organisation_id TEXT NOT NULL,
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 160),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (id, organisation_id),
  FOREIGN KEY (organisation_id) REFERENCES organisations(id) ON DELETE RESTRICT,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (organisation_id, created_by)
    REFERENCES organisation_memberships(organisation_id, user_id) ON DELETE RESTRICT
) STRICT;

-- Workspace membership mirrors the runtime permission contract:
-- userId + organisationId + workspaceId + role.
CREATE TABLE workspace_memberships (
  id TEXT PRIMARY KEY,
  organisation_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'member', 'viewer')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'invited', 'suspended', 'removed')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (workspace_id, user_id),
  FOREIGN KEY (workspace_id, organisation_id)
    REFERENCES workspaces(id, organisation_id) ON DELETE RESTRICT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (organisation_id, user_id)
    REFERENCES organisation_memberships(organisation_id, user_id) ON DELETE RESTRICT
) STRICT;

CREATE TABLE business_profiles (
  id TEXT PRIMARY KEY,
  organisation_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  business_name TEXT NOT NULL CHECK (length(trim(business_name)) BETWEEN 1 AND 160),
  website_url TEXT,
  market TEXT,
  offer TEXT,
  audience TEXT,
  goals_json TEXT NOT NULL DEFAULT '[]',
  channels_json TEXT NOT NULL DEFAULT '[]',
  constraints_json TEXT NOT NULL DEFAULT '[]',
  version INTEGER NOT NULL DEFAULT 1 CHECK (version > 0),
  created_by TEXT NOT NULL,
  updated_by TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (workspace_id),
  FOREIGN KEY (workspace_id, organisation_id)
    REFERENCES workspaces(id, organisation_id) ON DELETE RESTRICT,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (organisation_id, created_by)
    REFERENCES organisation_memberships(organisation_id, user_id) ON DELETE RESTRICT,
  FOREIGN KEY (organisation_id, updated_by)
    REFERENCES organisation_memberships(organisation_id, user_id) ON DELETE RESTRICT
) STRICT;

CREATE TABLE evidence_items (
  id TEXT PRIMARY KEY,
  organisation_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('website_url', 'uploaded_file', 'manual_note', 'analytics_export')),
  title TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 240),
  status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (status IN ('pending_review', 'accepted', 'rejected', 'archived')),
  trust TEXT NOT NULL DEFAULT 'untrusted'
    CHECK (trust IN ('untrusted', 'reviewed')),
  provenance_json TEXT NOT NULL,
  captured_at TEXT NOT NULL,
  received_at TEXT NOT NULL,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (id, workspace_id, organisation_id),
  FOREIGN KEY (workspace_id, organisation_id)
    REFERENCES workspaces(id, organisation_id) ON DELETE RESTRICT,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (organisation_id, created_by)
    REFERENCES organisation_memberships(organisation_id, user_id) ON DELETE RESTRICT
) STRICT;

CREATE TABLE audit_events (
  id TEXT PRIMARY KEY,
  organisation_id TEXT NOT NULL,
  workspace_id TEXT,
  actor_user_id TEXT,
  event_type TEXT NOT NULL CHECK (length(trim(event_type)) BETWEEN 1 AND 120),
  subject_type TEXT NOT NULL CHECK (length(trim(subject_type)) BETWEEN 1 AND 80),
  subject_id TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome IN ('success', 'denied', 'failure')),
  details_json TEXT NOT NULL DEFAULT '{}',
  occurred_at TEXT NOT NULL,
  FOREIGN KEY (organisation_id) REFERENCES organisations(id) ON DELETE RESTRICT,
  FOREIGN KEY (workspace_id, organisation_id)
    REFERENCES workspaces(id, organisation_id) ON DELETE RESTRICT,
  FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (organisation_id, actor_user_id)
    REFERENCES organisation_memberships(organisation_id, user_id) ON DELETE RESTRICT
) STRICT;

CREATE INDEX idx_org_memberships_user ON organisation_memberships(user_id, status);
CREATE INDEX idx_workspace_memberships_user ON workspace_memberships(user_id, status);
CREATE INDEX idx_workspaces_org ON workspaces(organisation_id, status);
CREATE INDEX idx_evidence_workspace_received ON evidence_items(workspace_id, received_at DESC);
CREATE INDEX idx_evidence_org_status ON evidence_items(organisation_id, status);
CREATE INDEX idx_audit_workspace_time ON audit_events(workspace_id, occurred_at DESC);
CREATE INDEX idx_audit_org_time ON audit_events(organisation_id, occurred_at DESC);


-- Audit history is append-only at the database boundary. Corrections should be
-- represented by a new event rather than rewriting historical records.
CREATE TRIGGER audit_events_prevent_update
BEFORE UPDATE ON audit_events
BEGIN
  SELECT RAISE(ABORT, 'audit_events are append-only');
END;

CREATE TRIGGER audit_events_prevent_delete
BEFORE DELETE ON audit_events
BEGIN
  SELECT RAISE(ABORT, 'audit_events are append-only');
END;

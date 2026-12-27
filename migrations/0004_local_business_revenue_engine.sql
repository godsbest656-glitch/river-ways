-- River Ways Local Business Website Revenue Engine — MVP data foundation.
-- Apply only after verifying the target D1 database has migrations 0001–0003.
-- Internal operator records only. Do not expose these tables through public APIs
-- or a client portal until authentication and tenant isolation are implemented.
-- All timestamps are UTC ISO-8601 strings. Amounts are integer minor units.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS rw_sales_campaigns (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  geography TEXT NOT NULL,
  vertical TEXT NOT NULL,
  target_rows INTEGER NOT NULL DEFAULT 20 CHECK (target_rows BETWEEN 1 AND 500),
  qualification_rubric_version TEXT NOT NULL DEFAULT 'v1',
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','approved','running','paused','completed','cancelled')),
  budget_minor INTEGER CHECK (budget_minor IS NULL OR budget_minor >= 0),
  currency TEXT NOT NULL DEFAULT 'NGN' CHECK (length(currency) = 3),
  owner_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rw_business_prospects (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES rw_sales_campaigns(id),
  canonical_name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  locality TEXT NOT NULL DEFAULT '',
  country_code TEXT NOT NULL DEFAULT 'NG',
  website_url TEXT NOT NULL DEFAULT '',
  public_phone TEXT NOT NULL DEFAULT '',
  public_whatsapp TEXT NOT NULL DEFAULT '',
  public_contact_url TEXT NOT NULL DEFAULT '',
  listing_url TEXT NOT NULL DEFAULT '',
  dedupe_key TEXT NOT NULL,
  lifecycle_state TEXT NOT NULL DEFAULT 'candidate_discovered'
    CHECK (lifecycle_state IN (
      'candidate_discovered','source_verified','conversion_diagnosed','qualified',
      'demo_generated_private','outreach_drafted','outreach_approved','contacted',
      'replied','discovery_confirmed','proposal_sent','proposal_accepted',
      'invoice_issued','payment_pending','payment_verified','project_created',
      'content_collected','website_built','qa_passed','client_approved','published',
      'handover_complete','closed_won','unconfirmed','disqualified','duplicate',
      'do_not_contact','no_response','declined','proposal_expired','payment_failed',
      'refunded','blocked','cancelled','delivery_failed'
    )),
  qualification_score INTEGER CHECK (qualification_score IS NULL OR qualification_score BETWEEN 0 AND 100),
  qualification_rubric_version TEXT,
  assigned_to TEXT,
  next_action_at TEXT,
  opt_out_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(campaign_id, dedupe_key)
);

CREATE INDEX IF NOT EXISTS idx_rw_prospects_campaign_state
  ON rw_business_prospects(campaign_id, lifecycle_state, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_rw_prospects_next_action
  ON rw_business_prospects(lifecycle_state, next_action_at);

CREATE TABLE IF NOT EXISTS rw_prospect_observations (
  id TEXT PRIMARY KEY,
  prospect_id TEXT NOT NULL REFERENCES rw_business_prospects(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL,
  source_url TEXT NOT NULL,
  observed_field TEXT NOT NULL,
  observed_value TEXT NOT NULL DEFAULT '',
  evidence_note TEXT NOT NULL DEFAULT '',
  evidence_level TEXT NOT NULL CHECK (evidence_level IN ('observed','inferred','unknown')),
  confidence REAL CHECK (confidence IS NULL OR (confidence >= 0 AND confidence <= 1)),
  retrieved_at TEXT NOT NULL,
  content_hash TEXT,
  created_by TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rw_observations_prospect
  ON rw_prospect_observations(prospect_id, retrieved_at DESC);

CREATE TABLE IF NOT EXISTS rw_prospect_diagnostics (
  id TEXT PRIMARY KEY,
  prospect_id TEXT NOT NULL REFERENCES rw_business_prospects(id) ON DELETE CASCADE,
  rubric_version TEXT NOT NULL,
  observed_friction_json TEXT NOT NULL CHECK (json_valid(observed_friction_json)),
  hypotheses_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(hypotheses_json)),
  unknowns_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(unknowns_json)),
  score_breakdown_json TEXT NOT NULL CHECK (json_valid(score_breakdown_json)),
  total_score INTEGER NOT NULL CHECK (total_score BETWEEN 0 AND 100),
  booking_loss_claimed INTEGER NOT NULL DEFAULT 0 CHECK (booking_loss_claimed IN (0,1)),
  booking_loss_evidence TEXT NOT NULL DEFAULT '',
  reviewed_by TEXT,
  reviewed_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rw_outreach_drafts (
  id TEXT PRIMARY KEY,
  prospect_id TEXT NOT NULL REFERENCES rw_business_prospects(id),
  channel TEXT NOT NULL CHECK (channel IN ('email','phone','whatsapp','contact_form','other')),
  recipient TEXT NOT NULL,
  recipient_source_url TEXT NOT NULL,
  message_version INTEGER NOT NULL DEFAULT 1 CHECK (message_version > 0),
  subject TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','awaiting_approval','approved','sent','delivery_confirmed','failed','cancelled')),
  approved_by TEXT,
  approved_at TEXT,
  sent_at TEXT,
  provider_reference TEXT,
  opt_out_included INTEGER NOT NULL DEFAULT 1 CHECK (opt_out_included IN (0,1)),
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rw_suppression_records (
  id TEXT PRIMARY KEY,
  prospect_id TEXT REFERENCES rw_business_prospects(id),
  channel TEXT NOT NULL,
  recipient_key_hash TEXT NOT NULL,
  reason TEXT NOT NULL,
  source TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(channel, recipient_key_hash)
);

CREATE TABLE IF NOT EXISTS rw_proposals (
  id TEXT PRIMARY KEY,
  prospect_id TEXT NOT NULL REFERENCES rw_business_prospects(id),
  current_version INTEGER NOT NULL DEFAULT 1 CHECK (current_version > 0),
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','sent','accepted','declined','expired','superseded')),
  accepted_version INTEGER,
  accepted_by TEXT,
  accepted_at TEXT,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rw_proposal_versions (
  id TEXT PRIMARY KEY,
  proposal_id TEXT NOT NULL REFERENCES rw_proposals(id) ON DELETE CASCADE,
  version INTEGER NOT NULL CHECK (version > 0),
  scope_json TEXT NOT NULL CHECK (json_valid(scope_json)),
  line_items_json TEXT NOT NULL CHECK (json_valid(line_items_json)),
  amount_minor INTEGER NOT NULL CHECK (amount_minor >= 0),
  currency TEXT NOT NULL CHECK (length(currency) = 3),
  payment_terms_json TEXT NOT NULL CHECK (json_valid(payment_terms_json)),
  exclusions_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(exclusions_json)),
  valid_until TEXT,
  content_hash TEXT NOT NULL,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(proposal_id, version)
);

CREATE TABLE IF NOT EXISTS rw_invoices (
  id TEXT PRIMARY KEY,
  proposal_id TEXT NOT NULL REFERENCES rw_proposals(id),
  proposal_version INTEGER NOT NULL,
  invoice_number TEXT NOT NULL UNIQUE,
  amount_minor INTEGER NOT NULL CHECK (amount_minor >= 0),
  currency TEXT NOT NULL CHECK (length(currency) = 3),
  due_at TEXT,
  status TEXT NOT NULL DEFAULT 'issued'
    CHECK (status IN ('draft','issued','partially_paid','paid','overdue','void','refunded')),
  issued_at TEXT NOT NULL,
  created_by TEXT NOT NULL,
  UNIQUE(proposal_id, proposal_version)
);

CREATE TABLE IF NOT EXISTS rw_payments (
  id TEXT PRIMARY KEY,
  invoice_id TEXT NOT NULL REFERENCES rw_invoices(id),
  provider TEXT NOT NULL DEFAULT 'manual',
  provider_reference TEXT,
  amount_minor INTEGER NOT NULL CHECK (amount_minor > 0),
  currency TEXT NOT NULL CHECK (length(currency) = 3),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','verified','failed','refunded','reversed')),
  verification_method TEXT NOT NULL DEFAULT '',
  verified_by TEXT,
  verified_at TEXT,
  evidence_reference TEXT,
  idempotency_key TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  CHECK (provider_reference IS NULL OR length(provider_reference) <= 240)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_rw_payments_provider_reference
  ON rw_payments(provider, provider_reference)
  WHERE provider_reference IS NOT NULL AND provider_reference <> '';

CREATE INDEX IF NOT EXISTS idx_rw_payments_invoice
  ON rw_payments(invoice_id, status);

CREATE TABLE IF NOT EXISTS rw_website_jobs (
  id TEXT PRIMARY KEY,
  prospect_id TEXT NOT NULL REFERENCES rw_business_prospects(id),
  proposal_id TEXT NOT NULL REFERENCES rw_proposals(id),
  proposal_version INTEGER NOT NULL,
  payment_gate_status TEXT NOT NULL DEFAULT 'blocked'
    CHECK (payment_gate_status IN ('blocked','satisfied','exception_approved')),
  brief_json TEXT NOT NULL CHECK (json_valid(brief_json)),
  template_key TEXT NOT NULL,
  template_version TEXT NOT NULL,
  preview_url TEXT NOT NULL DEFAULT '',
  preview_expires_at TEXT,
  build_status TEXT NOT NULL DEFAULT 'not_started'
    CHECK (build_status IN ('not_started','queued','running','needs_review','qa_passed','client_approved','published','failed','cancelled')),
  qa_results_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(qa_results_json)),
  client_approved_by TEXT,
  client_approved_at TEXT,
  published_url TEXT NOT NULL DEFAULT '',
  publication_evidence TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rw_audit_events (
  id TEXT PRIMARY KEY,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('human','agent','system','provider')),
  actor_id TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  previous_state TEXT,
  new_state TEXT,
  correlation_id TEXT NOT NULL,
  approval_reference TEXT,
  evidence_reference TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(metadata_json)),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rw_audit_entity
  ON rw_audit_events(entity_type, entity_id, created_at);
CREATE INDEX IF NOT EXISTS idx_rw_audit_correlation
  ON rw_audit_events(correlation_id, created_at);

-- Deliberately no client-facing views or public endpoints in this migration.
-- Authentication, tenant isolation, API authorization and retention policy
-- must be implemented and tested before exposing prospect, proposal, invoice,
-- payment or delivery records outside the internal operator boundary.

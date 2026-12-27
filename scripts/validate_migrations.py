from pathlib import Path
import sqlite3

ROOT = Path(__file__).resolve().parents[1]
MIGRATIONS = ROOT / "migrations"
EXPECTED_FILES = [
    "0001_leads.sql",
    "0002_lead_pipeline_attribution.sql",
    "0003_lead_operations.sql",
    "0004_local_business_revenue_engine.sql",
    "0005_commercial_workflow_integrity.sql",
]

files = sorted(MIGRATIONS.glob("*.sql"))
names = [item.name for item in files]
if names != EXPECTED_FILES:
    raise SystemExit(f"Expected migrations {EXPECTED_FILES}, found {names}")

db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")

for migration in files:
    db.executescript(migration.read_text(encoding="utf-8"))

columns = {row[1] for row in db.execute("PRAGMA table_info(leads)")}
required_columns = {
    "id", "name", "email", "company", "goal", "details", "brief_hash",
    "notification_status", "ip_hash", "created_at", "notification_attempted_at",
    "stage", "source", "landing_page", "referrer", "utm_source", "utm_medium",
    "utm_campaign", "utm_content", "utm_term", "assigned_to", "next_action_at",
    "last_contacted_at", "closed_at", "updated_at",
}
missing_columns = required_columns - columns
if missing_columns:
    raise SystemExit(f"Missing leads columns: {sorted(missing_columns)}")

indexes = {row[1] for row in db.execute("PRAGMA index_list(leads)")}
required_indexes = {
    "idx_leads_email_created_at",
    "idx_leads_brief_duplicate",
    "idx_leads_stage_created_at",
    "idx_leads_source_created_at",
    "idx_leads_utm_campaign",
    "idx_leads_stage_follow_up",
    "idx_leads_assignee_stage",
}
if not required_indexes.issubset(indexes):
    raise SystemExit(f"Missing indexes: {sorted(required_indexes - indexes)}")

triggers = {
    row[0] for row in db.execute(
        "SELECT name FROM sqlite_master WHERE type = 'trigger' AND tbl_name = 'leads'"
    )
}
if triggers != {"leads_set_updated_at_after_insert", "leads_set_updated_at_after_update"}:
    raise SystemExit(f"Unexpected lead triggers: {sorted(triggers)}")

views = {
    row[0] for row in db.execute(
        "SELECT name FROM sqlite_master WHERE type = 'view'"
    )
}
if "ops_open_leads" not in views:
    raise SystemExit("Missing ops_open_leads view")

db.execute(
    """
    INSERT INTO leads (id, name, email, goal, brief_hash, ip_hash, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    """,
    ("lead-test", "Ada Example", "ada@example.com", "Growth", "brief-hash", "ip-hash", "2026-11-07T10:00:00.000Z"),
)

lead = db.execute(
    "SELECT stage, notification_status, updated_at FROM leads WHERE id = ?",
    ("lead-test",),
).fetchone()
if lead is None or lead[0] != "new" or lead[1] != "pending" or not lead[2]:
    raise SystemExit(f"Unexpected lead defaults or insert trigger result: {lead}")

open_lead = db.execute(
    "SELECT stage, follow_up_overdue FROM ops_open_leads WHERE id = ?",
    ("lead-test",),
).fetchone()
if open_lead != ("new", 0):
    raise SystemExit(f"Unexpected open-lead view row: {open_lead}")

db.execute(
    "UPDATE leads SET next_action_at = ? WHERE id = ?",
    ("2000-01-01T00:00:00Z", "lead-test"),
)
overdue = db.execute(
    "SELECT follow_up_overdue FROM ops_open_leads WHERE id = ?",
    ("lead-test",),
).fetchone()
if overdue != (1,):
    raise SystemExit(f"Overdue follow-up was not detected: {overdue}")

db.execute("UPDATE leads SET stage = 'won' WHERE id = ?", ("lead-test",))
if db.execute("SELECT id FROM ops_open_leads WHERE id = ?", ("lead-test",)).fetchone() is not None:
    raise SystemExit("Closed lead should not appear in ops_open_leads")

for statement in (
    "UPDATE leads SET stage = 'invalid' WHERE id = 'lead-test'",
    "UPDATE leads SET notification_status = 'invalid' WHERE id = 'lead-test'",
):
    try:
        db.execute(statement)
    except sqlite3.IntegrityError:
        pass
    else:
        raise SystemExit(f"Expected a CHECK constraint to reject: {statement}")

db.execute(
    "INSERT INTO lead_rate_limits (ip_hash, window_start, count) VALUES (?, ?, ?)",
    ("ip-hash", "2026-11-07T10:00:00.000Z", 1),
)

# Validate the local-business revenue-engine schema and its critical invariants.
required_revenue_tables = {
    "rw_sales_campaigns",
    "rw_business_prospects",
    "rw_prospect_observations",
    "rw_prospect_diagnostics",
    "rw_outreach_drafts",
    "rw_suppression_records",
    "rw_proposals",
    "rw_proposal_versions",
    "rw_invoices",
    "rw_payments",
    "rw_website_jobs",
    "rw_audit_events",
}
actual_tables = {
    row[0] for row in db.execute(
        "SELECT name FROM sqlite_master WHERE type = 'table'"
    )
}
missing_revenue_tables = required_revenue_tables - actual_tables
if missing_revenue_tables:
    raise SystemExit(f"Missing revenue-engine tables: {sorted(missing_revenue_tables)}")

db.execute(
    """
    INSERT INTO rw_sales_campaigns
      (id, name, geography, vertical, owner_id, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    """,
    ("campaign-1", "Lagos salon pilot", "Lagos, NG", "salon", "owner-1", "2026-12-25T00:00:00Z", "2026-12-25T00:00:00Z"),
)
db.execute(
    """
    INSERT INTO rw_business_prospects
      (id, campaign_id, canonical_name, dedupe_key, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
    """,
    ("prospect-1", "campaign-1", "Example Salon", "example-salon-lagos", "2026-12-25T00:00:00Z", "2026-12-25T00:00:00Z"),
)
db.execute(
    """
    INSERT INTO rw_prospect_observations
      (id, prospect_id, source_type, source_url, observed_field, observed_value,
       evidence_level, retrieved_at, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """,
    ("observation-1", "prospect-1", "website", "https://example.test", "booking_cta", "No booking CTA observed", "observed", "2026-12-25T00:00:00Z", "research-agent"),
)
db.execute(
    """
    INSERT INTO rw_prospect_diagnostics
      (id, prospect_id, rubric_version, observed_friction_json,
       score_breakdown_json, total_score, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    """,
    ("diagnostic-1", "prospect-1", "v1", "[]", "{}", 70, "2026-12-25T00:00:00Z"),
)
db.execute(
    """
    INSERT INTO rw_outreach_drafts
      (id, prospect_id, channel, recipient, recipient_source_url, body,
       created_by, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """,
    ("outreach-1", "prospect-1", "whatsapp", "+2340000000000", "https://example.test/contact", "Draft only", "operator-1", "2026-12-25T00:00:00Z", "2026-12-25T00:00:00Z"),
)
db.execute(
    """
    INSERT INTO rw_suppression_records
      (id, prospect_id, channel, recipient_key_hash, reason, source, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    """,
    ("suppression-1", "prospect-1", "whatsapp", "hashed-recipient", "test", "operator", "2026-12-25T00:00:00Z"),
)
def expect_integrity_error(statement, parameters=()):
    try:
        db.execute(statement, parameters)
    except sqlite3.IntegrityError:
        return
    raise SystemExit(f"Expected a CHECK, UNIQUE, or foreign-key constraint to reject: {statement}")

db.execute(
    """
    INSERT INTO rw_proposals (id, prospect_id, created_by, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?)
    """,
    ("proposal-1", "prospect-1", "operator-1", "2026-12-25T00:00:00Z", "2026-12-25T00:00:00Z"),
)
db.execute(
    """
    INSERT INTO rw_proposal_versions
      (id, proposal_id, version, scope_json, line_items_json, amount_minor,
       currency, payment_terms_json, content_hash, created_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """,
    ("proposal-version-1", "proposal-1", 1, "{}", "[]", 85000000, "NGN", "{}", "sha256:test", "operator-1", "2026-12-25T00:00:00Z"),
)
# An invoice cannot be issued against an unaccepted proposal.
expect_integrity_error(
    """
    INSERT INTO rw_invoices
      (id, proposal_id, proposal_version, invoice_number, amount_minor,
       currency, issued_at, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """,
    ("invoice-unaccepted", "proposal-1", 1, "RW-TEST-UNACCEPTED", 85000000, "NGN", "2026-12-25T00:00:00Z", "operator-1"),
)
expect_integrity_error(
    """
    INSERT INTO rw_proposals
      (id, prospect_id, current_version, status, accepted_version,
       accepted_by, accepted_at, created_by, created_at, updated_at)
    VALUES (?, ?, 1, 'accepted', 1, 'client-1', '2026-12-25T01:00:00Z',
            'operator-1', '2026-12-25T00:00:00Z', '2026-12-25T00:00:00Z')
    """,
    ("proposal-bypass", "prospect-1"),
)
db.execute(
    """
    UPDATE rw_proposals
    SET status = 'accepted', accepted_version = 1,
        accepted_by = 'client-1', accepted_at = '2026-12-25T01:00:00Z'
    WHERE id = 'proposal-1'
    """
)
expect_integrity_error(
    "UPDATE rw_proposals SET accepted_version = 2 WHERE id = 'proposal-1'"
)
expect_integrity_error(
    "UPDATE rw_proposals SET current_version = 2 WHERE id = 'proposal-1'"
)
expect_integrity_error(
    "UPDATE rw_proposal_versions SET scope_json = '{\"changed\":true}' WHERE id = 'proposal-version-1'"
)
expect_integrity_error(
    "DELETE FROM rw_proposal_versions WHERE id = 'proposal-version-1'"
)
expect_integrity_error(
    """
    INSERT INTO rw_invoices
      (id, proposal_id, proposal_version, invoice_number, amount_minor,
       currency, status, issued_at, created_by)
    VALUES (?, ?, ?, ?, ?, ?, 'paid', ?, ?)
    """,
    ("invoice-bypass", "proposal-1", 1, "RW-TEST-PAID-BYPASS", 85000000, "NGN", "2026-12-25T00:00:00Z", "operator-1"),
)
db.execute(
    """
    INSERT INTO rw_invoices
      (id, proposal_id, proposal_version, invoice_number, amount_minor,
       currency, issued_at, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """,
    ("invoice-1", "proposal-1", 1, "RW-TEST-0001", 85000000, "NGN", "2026-12-25T00:00:00Z", "operator-1"),
)

# Multiple partial manual payments without provider references must be valid.
for payment_id, amount, key in (
    ("payment-1", 51000000, "manual-payment-1"),
    ("payment-2", 25500000, "manual-payment-2"),
):
    db.execute(
        """
        INSERT INTO rw_payments
          (id, invoice_id, amount_minor, currency, idempotency_key, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (payment_id, "invoice-1", amount, "NGN", key, "2026-12-25T00:00:00Z"),
    )

db.execute(
    """
    INSERT INTO rw_website_jobs
      (id, prospect_id, proposal_id, proposal_version, brief_json,
       template_key, template_version, created_by, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """,
    ("website-job-1", "prospect-1", "proposal-1", 1, "{}", "salon-booking", "v1", "operator-1", "2026-12-25T00:00:00Z", "2026-12-25T00:00:00Z"),
)
db.execute(
    """
    INSERT INTO rw_audit_events
      (id, actor_type, actor_id, action, entity_type, entity_id,
       correlation_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """,
    ("audit-1", "agent", "research-agent", "prospect.observed", "prospect", "prospect-1", "correlation-1", "2026-12-25T00:00:00Z"),
)

# Commercial gates: partial/unverified payments cannot unlock paid status or delivery.
expect_integrity_error(
    """
    INSERT INTO rw_payments
      (id, invoice_id, amount_minor, currency, idempotency_key, created_at,
       status)
    VALUES (?, ?, ?, ?, ?, ?, 'verified')
    """,
    ("payment-bypass", "invoice-1", 100, "NGN", "payment-bypass", "2026-12-25T01:59:00Z"),
)
expect_integrity_error(
    "UPDATE rw_invoices SET status = 'paid' WHERE id = 'invoice-1'"
)
expect_integrity_error(
    "UPDATE rw_payments SET status = 'verified' WHERE id = 'payment-1'"
)
db.execute(
    """
    UPDATE rw_payments
    SET status = 'verified', verified_by = 'finance-1',
        verified_at = '2026-12-25T02:00:00Z',
        evidence_reference = 'finance-record://payment-1'
    WHERE id = 'payment-1'
    """
)
db.execute(
    """
    UPDATE rw_payments
    SET status = 'verified', verified_by = 'finance-1',
        verified_at = '2026-12-25T02:01:00Z',
        evidence_reference = 'finance-record://payment-2'
    WHERE id = 'payment-2'
    """
)
expect_integrity_error(
    "UPDATE rw_invoices SET status = 'paid' WHERE id = 'invoice-1'"
)
db.execute(
    """
    INSERT INTO rw_payments
      (id, invoice_id, amount_minor, currency, idempotency_key, created_at,
       status, verified_by, verified_at, evidence_reference)
    VALUES (?, ?, ?, ?, ?, ?, 'verified', ?, ?, ?)
    """,
    ("payment-3", "invoice-1", 8500000, "NGN", "manual-payment-3",
     "2026-12-25T02:02:00Z", "finance-1", "2026-12-25T02:02:00Z",
     "finance-record://payment-3"),
)
db.execute("UPDATE rw_invoices SET status = 'paid' WHERE id = 'invoice-1'")
db.execute(
    "UPDATE rw_website_jobs SET payment_gate_status = 'satisfied' WHERE id = 'website-job-1'"
)
expect_integrity_error(
    """
    INSERT INTO rw_website_jobs
      (id, prospect_id, proposal_id, proposal_version, payment_gate_status,
       brief_json, template_key, template_version, created_by, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'exception_approved', ?, ?, ?, ?, ?, ?)
    """,
    ("website-job-exception-bypass", "prospect-1", "proposal-1", 1, "{}",
     "salon-booking", "v1", "operator-1", "2026-12-25T02:02:30Z", "2026-12-25T02:02:30Z"),
)
# Exceptions require a separate approval audit record bound to the exact job.
db.execute(
    """
    INSERT INTO rw_website_jobs
      (id, prospect_id, proposal_id, proposal_version, brief_json,
       template_key, template_version, created_by, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """,
    ("website-job-exception", "prospect-1", "proposal-1", 1, "{}", "salon-booking", "v1", "operator-1", "2026-12-25T02:03:00Z", "2026-12-25T02:03:00Z"),
)
expect_integrity_error(
    "UPDATE rw_website_jobs SET payment_gate_status = 'exception_approved' WHERE id = 'website-job-exception'"
)
db.execute(
    """
    INSERT INTO rw_audit_events
      (id, actor_type, actor_id, action, entity_type, entity_id,
       correlation_id, approval_reference, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """,
    ("audit-payment-exception", "human", "owner-1", "payment_gate.exception_approved",
     "website_job", "website-job-exception", "correlation-payment-exception",
     "approval://owner/one-time-exception", "2026-12-25T02:04:00Z"),
)
db.execute(
    "UPDATE rw_website_jobs SET payment_gate_status = 'exception_approved' WHERE id = 'website-job-exception'"
)

def expect_integrity_error(statement, parameters=()):
    try:
        db.execute(statement, parameters)
    except sqlite3.IntegrityError:
        return
    raise SystemExit(f"Expected a CHECK, UNIQUE, or foreign-key constraint to reject: {statement}")

expect_integrity_error(
    "INSERT INTO rw_business_prospects (id, campaign_id, canonical_name, dedupe_key, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
    ("prospect-duplicate", "campaign-1", "Duplicate", "example-salon-lagos", "2026-12-25T00:00:00Z", "2026-12-25T00:00:00Z"),
)
expect_integrity_error(
    "UPDATE rw_business_prospects SET lifecycle_state = 'not-a-state' WHERE id = 'prospect-1'"
)
expect_integrity_error(
    "INSERT INTO rw_payments (id, invoice_id, amount_minor, currency, idempotency_key, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    ("payment-duplicate-key", "invoice-1", 100, "NGN", "manual-payment-1", "2026-12-25T00:00:00Z"),
)
db.execute(
    """
    INSERT INTO rw_payments
      (id, invoice_id, provider, provider_reference, amount_minor, currency,
       idempotency_key, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """,
    ("payment-provider-1", "invoice-1", "paystack", "provider-ref-1", 100, "NGN", "provider-key-1", "2026-12-25T00:00:00Z"),
)
expect_integrity_error(
    """
    INSERT INTO rw_payments
      (id, invoice_id, provider, provider_reference, amount_minor, currency,
       idempotency_key, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """,
    ("payment-provider-duplicate", "invoice-1", "paystack", "provider-ref-1", 100, "NGN", "provider-key-2", "2026-12-25T00:00:00Z"),
)
expect_integrity_error(
    "INSERT INTO rw_business_prospects (id, campaign_id, canonical_name, dedupe_key, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
    ("prospect-orphan", "missing-campaign", "Orphan", "orphan", "2026-12-25T00:00:00Z", "2026-12-25T00:00:00Z"),
)

print(
    "Validated 5 D1 migrations, "
    f"{len(required_columns)} required lead columns, "
    f"{len(required_indexes)} indexes, 2 triggers, the ops_open_leads view, "
    "default values, follow-up overdue logic, revenue-engine tables, partial manual payments, provider-reference uniqueness, idempotency, foreign keys and CHECK constraints."
)

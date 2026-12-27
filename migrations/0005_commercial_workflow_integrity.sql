-- River Ways commercial workflow integrity gates.
-- Enforce proposal acceptance, verified payment evidence and paid-project eligibility
-- at the database boundary. This migration does not expose any records publicly.

CREATE TRIGGER IF NOT EXISTS rw_proposal_insert_cannot_bypass_acceptance
BEFORE INSERT ON rw_proposals
WHEN NEW.status = 'accepted'
 AND (
   NEW.accepted_version IS NULL
   OR NEW.accepted_version <> NEW.current_version
   OR NEW.accepted_by IS NULL OR trim(NEW.accepted_by) = ''
   OR NEW.accepted_at IS NULL OR trim(NEW.accepted_at) = ''
   OR NOT EXISTS (
     SELECT 1 FROM rw_proposal_versions v
     WHERE v.proposal_id = NEW.id AND v.version = NEW.accepted_version
   )
 )
BEGIN
  SELECT RAISE(ABORT, 'proposal acceptance requires the current immutable version and attributable acceptance');
END;

CREATE TRIGGER IF NOT EXISTS rw_proposal_acceptance_requires_current_version
BEFORE UPDATE OF status ON rw_proposals
WHEN NEW.status = 'accepted'
 AND (
   NEW.accepted_version IS NULL
   OR NEW.accepted_version <> NEW.current_version
   OR NEW.accepted_by IS NULL OR trim(NEW.accepted_by) = ''
   OR NEW.accepted_at IS NULL OR trim(NEW.accepted_at) = ''
   OR NOT EXISTS (
     SELECT 1 FROM rw_proposal_versions v
     WHERE v.proposal_id = NEW.id AND v.version = NEW.accepted_version
   )
 )
BEGIN
  SELECT RAISE(ABORT, 'proposal acceptance requires the current immutable version and attributable acceptance');
END;

CREATE TRIGGER IF NOT EXISTS rw_accepted_proposal_current_version_is_immutable
BEFORE UPDATE OF current_version ON rw_proposals
WHEN OLD.status = 'accepted' AND NEW.current_version <> OLD.current_version
BEGIN
  SELECT RAISE(ABORT, 'accepted proposal version is immutable');
END;

CREATE TRIGGER IF NOT EXISTS rw_accepted_proposal_version_content_is_immutable
BEFORE UPDATE ON rw_proposal_versions
WHEN EXISTS (
  SELECT 1 FROM rw_proposals p
  WHERE p.id = OLD.proposal_id
    AND p.status = 'accepted'
    AND p.accepted_version = OLD.version
)
BEGIN
  SELECT RAISE(ABORT, 'accepted proposal content is immutable');
END;

CREATE TRIGGER IF NOT EXISTS rw_accepted_proposal_version_cannot_be_deleted
BEFORE DELETE ON rw_proposal_versions
WHEN EXISTS (
  SELECT 1 FROM rw_proposals p
  WHERE p.id = OLD.proposal_id
    AND p.status = 'accepted'
    AND p.accepted_version = OLD.version
)
BEGIN
  SELECT RAISE(ABORT, 'accepted proposal content cannot be deleted');
END;

CREATE TRIGGER IF NOT EXISTS rw_proposal_accepted_version_is_immutable
BEFORE UPDATE OF accepted_version ON rw_proposals
WHEN OLD.status = 'accepted' AND NEW.accepted_version <> OLD.accepted_version
BEGIN
  SELECT RAISE(ABORT, 'accepted proposal version is immutable');
END;

CREATE TRIGGER IF NOT EXISTS rw_invoice_insert_cannot_start_paid
BEFORE INSERT ON rw_invoices
WHEN NEW.status = 'paid'
BEGIN
  SELECT RAISE(ABORT, 'invoice cannot be inserted as paid; verify payments after invoice creation');
END;

CREATE TRIGGER IF NOT EXISTS rw_invoice_requires_accepted_proposal
BEFORE INSERT ON rw_invoices
WHEN NOT EXISTS (
  SELECT 1 FROM rw_proposals p
  WHERE p.id = NEW.proposal_id
    AND p.status = 'accepted'
    AND p.accepted_version = NEW.proposal_version
)
BEGIN
  SELECT RAISE(ABORT, 'invoice requires the accepted proposal version');
END;

CREATE TRIGGER IF NOT EXISTS rw_payment_insert_verified_requires_evidence
BEFORE INSERT ON rw_payments
WHEN NEW.status = 'verified'
 AND (
   NEW.verified_by IS NULL OR trim(NEW.verified_by) = ''
   OR NEW.verified_at IS NULL OR trim(NEW.verified_at) = ''
   OR NEW.evidence_reference IS NULL OR trim(NEW.evidence_reference) = ''
 )
BEGIN
  SELECT RAISE(ABORT, 'verified payment requires verifier, timestamp and evidence reference');
END;

CREATE TRIGGER IF NOT EXISTS rw_payment_verification_requires_evidence
BEFORE UPDATE OF status ON rw_payments
WHEN NEW.status = 'verified'
 AND (
   NEW.verified_by IS NULL OR trim(NEW.verified_by) = ''
   OR NEW.verified_at IS NULL OR trim(NEW.verified_at) = ''
   OR NEW.evidence_reference IS NULL OR trim(NEW.evidence_reference) = ''
 )
BEGIN
  SELECT RAISE(ABORT, 'verified payment requires verifier, timestamp and evidence reference');
END;

CREATE TRIGGER IF NOT EXISTS rw_invoice_paid_requires_verified_total
BEFORE UPDATE OF status ON rw_invoices
WHEN NEW.status = 'paid'
 AND (
   COALESCE((
     SELECT SUM(p.amount_minor)
     FROM rw_payments p
     WHERE p.invoice_id = NEW.id
       AND p.status = 'verified'
       AND p.currency = NEW.currency
   ), 0) < NEW.amount_minor
 )
BEGIN
  SELECT RAISE(ABORT, 'invoice cannot be paid until verified payments cover the invoice amount');
END;

CREATE TRIGGER IF NOT EXISTS rw_website_job_exception_insert_requires_approval
BEFORE INSERT ON rw_website_jobs
WHEN NEW.payment_gate_status = 'exception_approved'
 AND NOT EXISTS (
   SELECT 1 FROM rw_audit_events a
   WHERE a.entity_type = 'website_job'
     AND a.entity_id = NEW.id
     AND a.action = 'payment_gate.exception_approved'
     AND a.approval_reference IS NOT NULL
     AND trim(a.approval_reference) <> ''
 )
BEGIN
  SELECT RAISE(ABORT, 'payment gate exception requires an attributable approval audit event');
END;

CREATE TRIGGER IF NOT EXISTS rw_website_job_payment_gate_on_insert
BEFORE INSERT ON rw_website_jobs
WHEN NEW.payment_gate_status = 'satisfied'
 AND NOT EXISTS (
   SELECT 1
   FROM rw_invoices i
   JOIN rw_proposals p ON p.id = i.proposal_id
   WHERE i.proposal_id = NEW.proposal_id
     AND i.proposal_version = NEW.proposal_version
     AND p.status = 'accepted'
     AND p.accepted_version = NEW.proposal_version
     AND i.status = 'paid'
     AND COALESCE((
       SELECT SUM(pay.amount_minor)
       FROM rw_payments pay
       WHERE pay.invoice_id = i.id
         AND pay.status = 'verified'
         AND pay.currency = i.currency
     ), 0) >= i.amount_minor
 )
BEGIN
  SELECT RAISE(ABORT, 'website job payment gate requires a fully verified paid invoice');
END;

CREATE TRIGGER IF NOT EXISTS rw_website_job_payment_gate_on_update
BEFORE UPDATE OF payment_gate_status ON rw_website_jobs
WHEN NEW.payment_gate_status = 'satisfied'
 AND NOT EXISTS (
   SELECT 1
   FROM rw_invoices i
   JOIN rw_proposals p ON p.id = i.proposal_id
   WHERE i.proposal_id = NEW.proposal_id
     AND i.proposal_version = NEW.proposal_version
     AND p.status = 'accepted'
     AND p.accepted_version = NEW.proposal_version
     AND i.status = 'paid'
     AND COALESCE((
       SELECT SUM(pay.amount_minor)
       FROM rw_payments pay
       WHERE pay.invoice_id = i.id
         AND pay.status = 'verified'
         AND pay.currency = i.currency
     ), 0) >= i.amount_minor
 )
BEGIN
  SELECT RAISE(ABORT, 'website job payment gate requires a fully verified paid invoice');
END;

CREATE TRIGGER IF NOT EXISTS rw_website_job_exception_requires_approval
BEFORE UPDATE OF payment_gate_status ON rw_website_jobs
WHEN NEW.payment_gate_status = 'exception_approved'
 AND NOT EXISTS (
   SELECT 1 FROM rw_audit_events a
   WHERE a.entity_type = 'website_job'
     AND a.entity_id = NEW.id
     AND a.action = 'payment_gate.exception_approved'
     AND a.approval_reference IS NOT NULL
     AND trim(a.approval_reference) <> ''
 )
BEGIN
  SELECT RAISE(ABORT, 'payment gate exception requires an attributable approval audit event');
END;

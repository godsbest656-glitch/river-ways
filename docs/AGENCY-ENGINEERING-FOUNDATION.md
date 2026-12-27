# River Ways Agency Engineering Foundation

**Status:** Implemented foundation; CI verification required before acceptance  
**Scope:** River Ways agency operating platform. Avenize / `fabric` is separate.

## Objective

Shorten delivery time by evaluating reusable resources before building, and by enforcing evidence at the commercial hand-offs that turn a prospect into paid, deliverable work.

## Implemented in this change

| Capability | Implementation | Boundary |
|---|---|---|
| Resource intelligence | Machine-readable candidate registry, evaluation protocol and integrity validator | Candidate entries are not approved or installed |
| Resource adoption control | Licence, maintenance, security, integration and cost evidence required before approval | Upstream reviews remain to be completed |
| Prospect qualification | Deterministic six-category v1 rubric with evidence-backed points and hard-disqualifier precedence | Domain function only; not yet wired to an authenticated operator API |
| Proposal integrity | Accepted proposal version must exist, be attributable and remain immutable | No proposal editor or client acceptance UI |
| Invoice integrity | Invoice must reference the accepted proposal version | No invoice delivery or accounting integration |
| Payment integrity | Verified payment requires verifier, timestamp and evidence reference; paid invoice requires reconciled verified amount | No payment-provider webhook or finance UI |
| Delivery gate | Website job cannot be marked payment-satisfied without a fully verified paid invoice; exceptions require an approval audit event | No website build queue or client portal |
| Verification | Python SQLite migration tests, Node unit tests and CI workflow | Passing checks certify code/schema invariants, not a live D1 environment |

## Capability requirements

- **RW-U-102:** evidence-backed prospect qualification.
- **RW-U-104:** immutable accepted proposal version.
- **RW-U-105:** attributable payment verification and invoice reconciliation.
- **RW-U-106:** delivery work gated by verified payment or a separately recorded approval exception.
- **RW-U-501:** reusable resources mapped to agency capabilities.
- **RW-U-502:** evidence-backed resource evaluation before adoption.
- **RW-U-503:** compare reuse, integration and custom-build options.
- **RW-U-504:** integrate with explicit boundaries and exit paths.
- **RW-U-505:** measure actual time-to-capability and total cost.
- **RW-U-506:** select protocols and standards by demonstrated interoperability need.

## Resource registry rules

The registry includes repository, protocol and standard candidates. Each is marked `candidate` / `evaluate` until the required evidence is recorded. A passing registry validator checks data integrity only; it does not certify the upstream project.

## Commercial safety rules

- Prospect evidence must distinguish observed facts, inference and unknowns.
- A high numeric score never overrides a hard disqualifier.
- Outreach remains draft-only until an authorised person approves exact recipient, channel and content.
- An invoice cannot be issued against an unaccepted or superseded proposal version.
- A payment cannot be marked verified without an attributable verifier and evidence reference.
- A website job cannot pass its payment gate on a customer assertion or screenshot alone.
- Payment exceptions require a separate approval audit event bound to the job.
- No production migration, public endpoint, client-data exposure, payment-provider activation or publishing action is part of this change.

## Next implementation slices

1. Add an authenticated operator boundary and role/tenant checks before exposing internal records.
2. Implement campaign creation, candidate import, source observations and duplicate detection against D1.
3. Connect the qualification evaluator to persisted diagnostic and decision records.
4. Add proposal versioning, acceptance evidence and invoice generation to the operator workflow.
5. Select a payment provider only after owner approval; implement signature-verified webhooks and reconciliation.
6. Create project/website jobs from paid engagements, then add private preview, QA and client approval.
7. Add a real operational dashboard using persisted records and reconciled revenue metrics.
8. Audit the resource candidates and adopt only the smallest interoperable stack that passes licence, security, maintenance, cost and integration review.

## Release boundary

This foundation must pass its CI checks and receive code review before merge. Migrations are not automatically applied to Preview or Production. Production data, DNS, traffic, secrets, payments and deployments remain outside agent authority and require explicit owner approval.

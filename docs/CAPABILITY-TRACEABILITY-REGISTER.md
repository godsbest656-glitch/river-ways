# River Ways — Capability and Traceability Register

**Status:** Initial baseline; implementation status intentionally unverified  
**Date:** 23 December 2026  
**Authority:** `docs/USER-FIRST-OPERATING-SPEC.md`

This register maps user outcomes to capabilities, records, controls and proof. Status values must be updated only from evidence in the exact candidate branch/environment.

## Status vocabulary

- `not_audited`: no current evidence reviewed.
- `not_started`: requirement is understood but implementation has not begun.
- `in_progress`: implementation exists but acceptance is incomplete.
- `implemented_unverified`: code exists; required tests/evidence are absent.
- `verified`: acceptance criteria passed in the named environment.
- `blocked`: a documented dependency or owner decision prevents progress.
- `deferred`: intentionally outside the current release.

Do not infer status from branch names, previous reports or the existence of a UI.

## P0 — Trust, identity and operational control

| ID | User outcome / capability | Required records or interfaces | Controls | Acceptance evidence | Initial status |
|---|---|---|---|---|---|
| RW-U-001 | Every user sees only authorized information | users, memberships, organizations, roles, sessions | server-side authorization; tenant isolation | role matrix and cross-tenant tests | not_audited |
| RW-U-002 | User understands what is happening | workflow instances, events, owners, blockers | canonical states; no silent transitions | state-transition tests and visible history | not_started |
| RW-U-003 | User can trust completion claims | evidence references, evaluations, approvals | evidence required for verified/completed | acceptance test links and evidence view | not_started |
| RW-U-004 | Consequential actions are attributable | audit_events | actor, timestamp, target, before/after, correlation ID | audit event tests and redaction tests | not_audited |
| RW-U-005 | User can approve exact work | approvals, versions, action payloads | approval bound to version/action/destination | approval expiry/replay/tamper tests | not_audited |
| RW-U-006 | Failed work can be recovered | jobs, attempts, idempotency keys | bounded retry, timeout, dead-letter, resume/cancel | retry and duplicate-action tests | not_started |
| RW-U-007 | Business data is protected | data inventory, retention policies, asset metadata | minimization, access, export/deletion | privacy and access tests | not_audited |
| RW-U-008 | Platform operation is cost-controlled | resource registry, quotas, job limits | no silent paid calls; budgets | quota and provider-disabled tests | not_started |

## P1 — Commercial journey

| ID | User outcome / capability | Required records or interfaces | Controls | Acceptance evidence | Initial status |
|---|---|---|---|---|---|
| RW-U-101 | Visitor submits an enquiry | enquiries/leads, source, consent/context | validation, abuse protection, deduplication | API tests and controlled preview submission | in_progress |
| RW-U-102 | Operator qualifies a prospect | prospects, sources, observations, rubric | provenance and confidence | source review and qualification tests | implemented_unverified |
| RW-U-103 | Operator manages customer relationship | organizations, contacts, interactions | access scope and opt-out state | CRM CRUD and authorization tests | not_started |
| RW-U-104 | Client receives a clear proposal | proposals, versions, line items, terms | immutable accepted version | proposal acceptance tests | implemented_unverified |
| RW-U-105 | Payment is correctly verified | invoices, payments, verification evidence | provider confirmation or attributable manual verification | reconciliation and duplicate-payment tests | implemented_unverified |
| RW-U-106 | Paid scope becomes a project | engagements, projects, milestones | payment/scope gate | project-creation eligibility tests | not_started |
| RW-U-107 | Client knows next steps | onboarding checklist, notifications | no false delivery claims | end-to-end onboarding test | not_started |

## P2 — Project and delivery journey

| ID | User outcome / capability | Required records or interfaces | Controls | Acceptance evidence | Initial status |
|---|---|---|---|---|---|
| RW-U-201 | Team coordinates work | projects, tasks, milestones, dependencies | owner, due date, valid state transitions | task lifecycle and dependency tests | not_started |
| RW-U-202 | Client sees safe progress | client-safe project projection | tenant and field-level filtering | cross-tenant and leakage tests | not_started |
| RW-U-203 | Scope changes are transparent | change requests, proposal versions, approvals | explicit client acceptance | scope-change workflow tests | not_started |
| RW-U-204 | Deliverables are versioned | deliverables, versions, files, checks | private by default; rights metadata | upload/version/access tests | not_started |
| RW-U-205 | Client can review and request changes | review items, comments, approvals | version-bound approvals | browser and API E2E tests | not_started |
| RW-U-206 | Client receives final work | export records, delivery events | acceptance and file integrity | download/access verification | not_started |

## P3 — Creative and campaign operations

| ID | User outcome / capability | Required records or interfaces | Controls | Acceptance evidence | Initial status |
|---|---|---|---|---|---|
| RW-U-301 | Creative team receives a complete brief | briefs, brand profiles, assets | required-field and rights validation | brief schema tests | not_started |
| RW-U-302 | Strategy is explainable | strategy runs, input snapshots, hypotheses | advisory until approved | reproducibility and human-review tests | not_started |
| RW-U-303 | Production is observable | batches, asset jobs, attempts, outputs | resource limits, idempotency, resume | partial-failure and resume tests | not_started |
| RW-U-304 | Outputs meet requirements | quality checks, rights, versions | automated plus human review | format, spelling, accessibility, claim checks | not_started |
| RW-U-305 | Campaign approval is explicit | campaign versions, approvals, destinations | approval bound to exact payload | approval tamper and replay tests | not_started |
| RW-U-306 | Publishing status is truthful | publishing jobs, provider receipts | provider-confirmed success | provider sandbox/controlled test | not_started |
| RW-U-307 | Performance report is trustworthy | imports, metric observations, report snapshots | source, range, timezone, definitions | reconciliation tests | not_started |

## P4 — Acquisition, intelligence and AI workforce

| ID | User outcome / capability | Required records or interfaces | Controls | Acceptance evidence | Initial status |
|---|---|---|---|---|---|
| RW-U-401 | Operator finds relevant businesses | source runs, prospect records | approved sources and usage limits | provenance and duplicate tests | not_started |
| RW-U-402 | Operator understands qualification | rubric, evidence, confidence, decision | explainable score; human override | rubric and evidence tests | not_started |
| RW-U-403 | Outreach is safe and authorized | drafts, consent/opt-out, suppression | human approval before send | no-send default and suppression tests | not_started |
| RW-U-404 | Agent receives a bounded assignment | task contract, scope, acceptance | deny-by-default tool policy | invalid contract and path-scope tests | implemented_unverified |
| RW-U-405 | Agent actions are visible | traces, tool calls, evaluation records | secret/PII redaction | trace and redaction tests | implemented_unverified |
| RW-U-406 | Agent cannot exceed authority | policy decisions, approval receipts | no production deploy; gated external writes | deny/allow/expiry/replay tests | implemented_unverified |
| RW-U-407 | Agent work is independently evaluated | evaluator runs and evidence | no self-certification | evaluator fixtures and end-to-end tests | not_started |
| RW-U-408 | Operator can inspect platform health | job health, errors, queue depth, integration state | no simulated data | monitoring and incident drills | not_started |

## P5 — Resource intelligence and accelerated engineering

| ID | User outcome / capability | Required records or interfaces | Controls | Acceptance evidence | Initial status |
|---|---|---|---|---|---|
| RW-U-501 | Team can discover reusable resources for a validated requirement | resource registry, upstream URLs, capability mappings | discovery is not adoption; exact source provenance | registry integrity tests and source review | in_progress |
| RW-U-502 | Team can evaluate resources before adoption | licence, maintenance, security, integration, cost and exit assessments | unknown is not pass; no unapproved recurring cost | evidence-backed evaluation record and risk review | not_started |
| RW-U-503 | Team can choose reuse, integration or custom build rationally | build-versus-reuse decision, alternatives, effort estimates | reuse existing capability first; record why custom work is necessary | decision record with comparative effort and risk | not_started |
| RW-U-504 | Team can integrate resources without creating lock-in or duplicate systems | adapters, version pins, data contracts, ownership and exit plan | one source of truth; least privilege; reversible integration | integration tests, export/rollback test and dependency review | not_started |
| RW-U-505 | Team can measure whether resource reuse accelerates delivery | implementation effort, integration effort, time-to-capability, defects and operating cost | measure actuals; do not claim estimated savings as achieved | completed work-package evidence and post-implementation review | not_started |
| RW-U-506 | Team can reuse established protocols and standards consistently | protocol/standard catalogue, version and conformance evidence | choose by interoperability need; no protocol adoption by trend | contract tests and documented conformance decision | not_started |

## Implementation evidence — commercial workflow foundation

The current branch adds a deterministic qualification evaluator in `functions/lib/revenue-engine/qualification.js`. It enforces the six-category v1 rubric, source evidence for awarded points, an inferred-evidence ceiling, hard-disqualifier precedence and priority/manual-review/not-qualified outcomes. Automated tests are in `tests/revenue-engine/qualification.test.mjs`.

Migration `0005_commercial_workflow_integrity.sql` adds database-level controls for attributable proposal acceptance, accepted-version immutability, invoice issuance only against an accepted version, payment verification evidence, invoice paid-state reconciliation and payment-gated website-job creation. A payment-gate exception requires a separate approval audit event bound to the website-job record.

These are domain and database controls, not a complete operator application or authenticated workflow API. They remain `implemented_unverified` until the exact branch checks pass and the controls are exercised through the intended D1 runtime. No migration has been applied to Preview or Production.

## Implementation mapping rules

Every implementation task must reference one or more requirement IDs. Every API route, migration, workflow, agent tool and UI surface must declare:
- owning capability ID;
- actor and permission requirements;
- tenant/data boundary;
- input/output schema;
- state changes and emitted events;
- error and retry behavior;
- audit/evidence behavior;
- acceptance tests.

## Priority order

1. Verify current enquiry capture and existing lead foundation before modifying it.
2. Verify existing agent policy primitives and their tests before extending them.
3. Implement the shared operational records and state/audit/evidence protocol.
4. Implement authenticated identity and tenant isolation before client records or portal exposure.
5. Complete enquiry → qualification → proposal → acceptance → payment verification → project creation.
6. Complete project → task → deliverable → review → approval → report.
7. Add creative production, acquisition automation and publishing only after the controls they depend on.
8. Build dashboard views from persisted records after the underlying workflows are real.

## Audit update format

When updating a status, record:
- exact branch and commit;
- file/API/migration references;
- command and test result;
- environment (local, CI, preview, production);
- timestamp;
- known limitations and next action.

No status may be changed to `verified` without reproducible evidence.

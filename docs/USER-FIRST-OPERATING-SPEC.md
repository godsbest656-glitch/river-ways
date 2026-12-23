# River Ways — User-First Operating Specification

**Status:** Active engineering baseline  
**Version:** 1.0  
**Date:** 23 December 2026  
**Applies to:** River Ways public experience and future internal/client operating platform  
**Does not apply to:** Avenize / `fabric`, which remains a separate client product, repository, data boundary, deployment and roadmap.

## 1. Product definition

River Ways is an intelligent agency operating platform. It must help River Ways and its clients move from a clearly understood business need to an agreed service, coordinated delivery, approved output and evidence-backed result.

The platform is not defined by its dashboard, AI agents, repository collection or technology stack. It is defined by the outcomes users can reliably complete.

The public website remains the acquisition and trust surface. The internal workspace supports agency operations. The client workspace provides controlled visibility, submission, review and approval. These surfaces share governed business records and workflow contracts; they do not share unrestricted access.

## 2. Product promise and outcome boundaries

A user must be able to answer, at any point:
- What am I trying to accomplish?
- What has the system or team done?
- What is happening now?
- What is waiting on me or someone else?
- What has been verified?
- What evidence supports the reported result?
- What will happen next?

The system must distinguish:
- configured vs connected;
- connected vs operational;
- attempted vs succeeded;
- generated vs reviewed;
- approved vs published;
- completed vs verified;
- quoted vs contracted vs invoiced vs collected revenue.

No UI, agent or report may collapse these states into an optimistic completion claim.

## 3. Users and responsibilities

### Public visitor / prospective client
Can understand River Ways, inspect truthful work and services, submit an enquiry, and understand what happens next. A visitor does not receive access to internal operations.

### Client
Can access only their own organization, authorized projects, briefs, agreed scope, invoices/payment records where supported, review items, approvals, reports and deliverables. Clients cannot see internal notes, other clients, prospect databases, internal margins, credentials or unapproved work.

### Founder / administrator
Owns product policy, commercial decisions, role assignment, risk acceptance, external-write approvals and production release. Administrative authority must be explicit and auditable.

### Account lead / project manager
Owns client coordination, scope, milestones, assignments, deadlines, blockers and status communication.

### Strategist / researcher
Owns research quality, source provenance, strategic recommendations, assumptions and measurement definitions.

### Creative producer / designer
Owns briefs, asset jobs, versions, quality checks, rights metadata, revisions and delivery readiness.

### Developer / technical operator
Owns integrations, technical delivery, code quality, tests, observability and technical incident handling.

### Finance operator
Owns quotes, invoices, payment verification, refunds, approved expenses and financial reporting from recorded transactions.

### AI agent
Is a scoped worker, never an implicit administrator. Each agent receives a defined task, allowed tools and paths, data access, budget/limits, deadline, acceptance criteria and stop conditions. It must record actions and evidence. External communication, publication, financial actions, destructive changes and production deployment require explicit human authorization.

### Read-only reviewer
Can inspect only assigned records and evidence. Cannot mutate business state.

Early-stage staff may hold multiple human roles, but the permission model must remain explicit.

## 4. User journeys and required outcomes

### Journey A — Enquiry to paid engagement
1. Visitor submits an enquiry.
2. System validates and records it with source, timestamp and consent/context fields.
3. Assigned operator reviews and qualifies it.
4. Operator records discovery, needs, constraints and next action.
5. Proposal defines deliverables, exclusions, price, payment terms, schedule and validity.
6. Client accepts the exact proposal version.
7. Payment is verified through an authorized provider record or documented manual verification.
8. Engagement and project are created from the accepted scope.
9. Client receives a clear onboarding checklist and status.

**Acceptance:** The chain enquiry → prospect/contact → opportunity → proposal/version → acceptance → payment record → engagement → project is traceable. No project is represented as paid based only on a message or unverified screenshot.

### Journey B — Project delivery
1. Project is created from approved scope.
2. Milestones, tasks, dependencies, owners and due dates are assigned.
3. Team records work and blockers against tasks.
4. Deliverables are versioned and linked to scope.
5. Client sees only client-safe progress and approved materials.
6. Scope changes are recorded and approved before they silently alter commitments.
7. Delivery is accepted and archived according to retention policy.

**Acceptance:** Status derives from persisted task/milestone records. Blocked and overdue work is visible. Completion has evidence and a responsible owner.

### Journey C — Creative production and approval
1. A structured brief records objective, audience, offer, channel, dates, formats, quantity, claims, CTA, constraints and supplied assets.
2. Inputs are checked for rights, completeness and provenance.
3. Strategy and asset plan are generated as proposals with rationale, assumptions and limitations.
4. An authorized operator approves the plan before batch execution.
5. Production jobs are queued, bounded, resumable and traceable.
6. Outputs pass technical, brand, spelling, claim, dimension, accessibility and rights checks.
7. Client reviews an exact asset version and approves, rejects or requests changes.
8. Final exports are delivered; public portfolio eligibility is a separate rights/permission decision.

**Acceptance:** Generated is not approved. Approved is not published. Partial batches remain partial. Every asset has source inputs, tool/model/template version where available, quality-check results and revision history.

### Journey D — Campaign publishing
1. Operator creates content and selects a channel.
2. System validates channel connection, account scope, media requirements and schedule.
3. Client/operator approves the exact content version and destination.
4. Scheduler submits only the approved payload.
5. Provider response and publication identifier are recorded.
6. Failure is visible and recoverable; the system does not report publication without provider evidence.
7. Performance data is imported only from authorized sources and carries date range, timezone, metric definitions and provenance.

**Acceptance:** No external post is published without authorization. A scheduled job is not a published post. Provider confirmation is required to claim success.

### Journey E — Research and customer acquisition
1. Operator defines ideal customer profile, geography, source constraints and lawful contact purpose.
2. Research tools discover candidate businesses from approved sources.
3. Each record retains source URL, observation, retrieval time and confidence.
4. Duplicates, stale records and unsupported claims are flagged.
5. Qualification uses an explicit rubric and evidence, not an opaque score alone.
6. Outreach is prepared as a draft and requires human approval before sending.
7. Opt-outs and suppression rules are enforced across future campaigns.

**Acceptance:** Candidate is not verified; verified is not qualified; qualified is not contacted. No fabricated records, private scraping, login bypass or unapproved outreach.

### Journey F — Reporting and learning
1. Report selects a defined period and scope.
2. Operational metrics derive from tasks, milestones, approvals and event records.
3. Campaign metrics derive from authorized measurement sources.
4. Every metric includes definition, unit, source, date range, timezone and caveats.
5. Snapshot is retained so a delivered report does not silently change later.
6. Recommendations distinguish measured facts from estimates and hypotheses.

**Acceptance:** No fabricated results or arbitrary progress percentages. Missing data is displayed as unavailable, not zero or success.

### Journey G — AI task execution
1. Orchestrator validates a task contract.
2. Policy layer checks actor, role, task scope, resource and action.
3. Agent receives minimum necessary context and tools.
4. Each tool call is checked at the boundary.
5. Trace records action, target, result, duration and evidence while redacting secrets and private data.
6. Evaluator checks acceptance criteria independently.
7. Human approval is requested for gated actions.
8. Task is marked verified only when criteria pass; otherwise it is blocked, failed or needs verification.

**Acceptance:** Agents cannot grant themselves permissions, access secrets, send external communications, perform destructive operations or deploy production. A model response is not proof of execution.

## 5. Universal capability contract

Every capability must define:
1. Purpose and user outcome.
2. Trigger and initiating actor.
3. Inputs, provenance and validation.
4. Required permissions and resource limits.
5. Execution steps and state transitions.
6. Outputs and persisted records.
7. Accountable owner.
8. Failure, retry, cancellation and recovery behavior.
9. Audit events and user-visible status.
10. Acceptance criteria and verification evidence.

A capability without this contract is not ready for implementation.

## 6. Universal workflow states

Use consistent state vocabulary across product surfaces:

- `not_configured`: capability has not been set up.
- `not_connected`: required external dependency is unavailable.
- `ready`: prerequisites are satisfied; no execution has begun.
- `queued`: accepted for execution.
- `running`: execution is in progress.
- `awaiting_approval`: a human decision is required.
- `blocked`: a dependency or policy prevents progress.
- `needs_verification`: output exists but acceptance checks have not passed.
- `verified`: acceptance checks passed with recorded evidence.
- `completed`: the required workflow outcome has been achieved.
- `failed`: execution did not succeed.
- `cancelled`: an authorized actor stopped the work.
- `rejected`: a reviewer declined the submitted item.
- `changes_requested`: a reviewer requested a new version.

Transitions must be explicit, validated server-side and recorded. A user-facing label may be friendlier, but the underlying state must remain unambiguous.

## 7. Cross-cutting protocols

### Identity and authorization
Every action has an actor identity: human, agent, system or external provider. Authorize server-side against role, tenant, resource and action. Hiding a button is not authorization. Deny by default.

### Tenant isolation
Every client-owned record is scoped to an organization. Queries, mutations, file access, exports, search and background jobs must enforce the same boundary. Test cross-tenant access explicitly.

### Audit and provenance
Consequential actions record actor, action, resource, prior/new state, timestamp, correlation/task ID, evidence reference and approval reference. Preserve source URL/provider, retrieval time and transformation history for research and imported data. Do not log secrets or raw sensitive customer payloads.

### Approval
Approval binds to an exact resource, version, action, destination and payload. Any material change invalidates the previous approval. Approval records are attributable, timestamped and single-use for external actions where practical.

### Idempotency and recovery
External and background operations use idempotency keys, bounded retries, timeouts, dead-letter visibility and safe resume/cancel behavior. Retrying must not create duplicate invoices, messages, posts or asset jobs.

### Data lifecycle
Collect only what is needed. Define purpose, access, retention, export and deletion. Private assets are private by default. Public catalogue entries are explicit published projections, not direct exposure of operational tables.

### Financial truth
Store currency and amount explicitly. Distinguish quoted, contracted, invoiced, collected, refunded, recognized and expense values. Do not infer payments or profit.

### Cost and resource control
No new paid subscriptions, metered APIs, paid templates, stock assets or silently billable services without explicit owner approval. Free tiers are quota-limited, not unlimited. Record local compute/time limits and stop safely when limits are reached.

### Release control
Work on topic branches. No direct unreviewed changes to `main`, production deployment, DNS, routing, secrets or provider configuration without explicit owner authorization and the release gates in `docs/DEPLOYMENT-CONTROL.md`.

## 8. Transparency requirements

Every active workflow must expose:
- intended outcome and acceptance criteria;
- current state and current step;
- accountable owner or agent;
- start/last-updated timestamps and deadline where applicable;
- dependencies and blockers;
- action history;
- evidence and verification result;
- approval state;
- next action and who owns it.

The interface must distinguish facts, estimates, hypotheses and unavailable data. Do not display fabricated activity, fake metrics, placeholder integrations as connected, or simulated task success as real work.

## 9. Non-functional acceptance baseline

- Security: least privilege, tenant isolation, server-side authorization, input validation, safe file handling, secret redaction and tested recovery.
- Privacy: purpose limitation, minimization, retention, export/deletion path and no private scraping.
- Reliability: idempotency, bounded retries, resumability, visible errors and no silent data loss.
- Accessibility: WCAG 2.2 AA target; keyboard, screen reader, contrast, zoom and reduced-motion support.
- Performance: mobile-first, measured budgets and no unnecessary runtime dependencies.
- Portability: exportable business records and documented provider boundaries.
- Observability: structured events, correlation IDs, health checks and actionable alerts.

## 10. Delivery sequence

1. Reality audit: inspect exact repository branch, code, migrations, tests, integrations and deployment assumptions.
2. Product traceability: map user journeys to capabilities, records, APIs, permissions and acceptance tests.
3. Operational core: identity, tenant isolation, audit, workflow states, approvals, job records and evidence.
4. Commercial workflow: enquiry, CRM, proposal, acceptance, payment verification and onboarding.
5. Delivery workflow: projects, tasks, milestones, deliverables, client visibility and reports.
6. Creative workflow: briefs, asset jobs, versioning, QA, review and approval.
7. Acquisition and publishing: sourced prospects, opt-outs, approval-gated outreach and provider-confirmed publishing.
8. AI workforce: scoped orchestration, tool-boundary policy, traces, evaluation and recovery.
9. Controlled release: end-to-end tests, security review, preview evidence and explicit release approval.

Do not build a broad dashboard before the records and workflows that make its numbers truthful exist.

## 11. Definition of done

A user journey is done only when:
- the user can complete it end to end;
- authorization and tenant boundaries are tested;
- state transitions are persisted and valid;
- audit and evidence records exist;
- loading, empty, success, failure and blocked states are usable;
- retries and recovery are safe;
- acceptance tests pass;
- limitations and unverified dependencies are visible;
- an operator can explain what happened without guessing.

A merged document, passing build or generated UI alone does not satisfy this definition.

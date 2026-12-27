# River Ways Resource Intelligence Protocol

**ID:** RW-RES-001  
**Status:** Initial operating protocol  
**Scope:** River Ways agency and internal operating platform only. Avenize / `fabric` remains separate.

## Purpose

Reduce delivery time by discovering, evaluating and integrating proven repositories, protocols, standards, processes and existing internal capabilities before commissioning custom development.

The goal is verified time-to-capability, not the size of the resource catalogue.

## Non-negotiable distinctions

- Discovered does not mean reviewed.
- A repository URL does not establish licence compatibility.
- Open source does not mean free to host, operate, modify or commercialise without conditions.
- Installed does not mean integrated.
- Integrated does not mean operational.
- A passing registry validator proves record integrity only; it does not certify upstream quality or a working integration.
- No new paid subscription, metered API, paid asset or recurring cost without explicit owner approval.

## Resource lifecycle

`DISCOVERED → TRIAGED → INVESTIGATING → EVALUATED → APPROVED → INTEGRATED → OPERATIONAL`

Exception outcomes: `REJECTED`, `DEFERRED`, `BLOCKED`.

Every transition must record the decision-maker, date, rationale and evidence. A resource may not skip evaluation. Operational status requires an actual end-to-end test in the named environment.

## Required evaluation

Every candidate is assessed for:

1. Capability fit: which River Ways user outcome and requirement does it satisfy?
2. Licence: exact licence, version, commercial use, modification, hosting, redistribution and attribution obligations.
3. Maintenance: meaningful release/commit activity, maintainer responsiveness, issue health and compatibility.
4. Security: dependency posture, vulnerability history, permissions, data handling, isolation and supply-chain risk.
5. Integration: interfaces, supported deployment, data ownership, authentication and compatibility with the current stack.
6. Cost: setup, hosting, compute, API usage, storage, support and ongoing maintenance.
7. Exit: exportability, portability, data ownership and replacement path.
8. Evidence: exact version/commit, review date, test output and source references.

Unknown is not a pass. If a dimension does not apply, record why and link evidence.

## Selection decisions

- `reuse_existing`: a verified River Ways capability already satisfies the requirement.
- `adopt`: use an upstream product with minimal adaptation.
- `integrate`: connect an existing resource through a supported interface.
- `adapt`: maintain a deliberately small, documented adaptation.
- `learn_from`: use patterns or concepts; do not take a runtime dependency.
- `defer`: useful but not needed for the current release.
- `reject`: fails a hard requirement or costs more than it saves.
- `evaluate`: insufficient evidence for a decision.

Prefer, in order: reuse an existing capability; use the current stack; integrate a mature resource; adapt a narrow component; build custom only for a genuine differentiator or missing control.

## Acceleration method

For each requirement:

1. **MOUSE:** inspect current code, data, processes and controls; state the measurable outcome and constraints.
2. Search the resource registry and upstream projects for existing solutions.
3. Compare at least one reuse/integration route with a minimal native-build route when relevant.
4. **MAIZE:** implement the smallest safe path, isolate adapters, pin versions and assign independent work packages.
5. Run tests against the actual integration, including denial, failure, retry, duplicate, recovery and cost-limit cases.
6. **CHEESE:** record the accepted result, evidence, owner, remaining gaps and next decision.

Parallel work is allowed only after interfaces, data ownership, dependency boundaries and acceptance criteria are stable. Do not parallelise conflicting changes to the same files or schema.

## Resource scorecard

Use a 0–5 score only after evidence is available:

| Dimension | Weight |
|---|---:|
| Capability fit | 20% |
| Readiness and maintenance | 15% |
| Licence/commercial compatibility | 15% |
| Security and privacy | 15% |
| Integration fit | 15% |
| Total cost of ownership | 10% |
| Time saved versus custom build | 10% |

Hard gates override the score: incompatible licence, unacceptable security posture, unbounded cost, unlawful data use or no safe exit path means reject or block. A high score does not override an approval boundary.

## Build-versus-reuse record

Each decision should capture:
- requirement and capability IDs;
- candidate resources considered;
- chosen option and rejected alternatives;
- estimated custom effort and integration effort;
- licence/security/cost evidence;
- integration owner and rollback/exit plan;
- tests and acceptance evidence;
- actual time-to-capability and rework after delivery.

This enables the agency to learn which resources genuinely accelerate future projects.

## First implementation priorities

1. Make the resource registry machine-readable and validate its integrity.
2. Map every candidate to the existing capability traceability register.
3. Audit the highest-leverage resources first: existing internal foundations, workflow automation, lead research, CRM, project delivery, creative production, agent protocols and verification tooling.
4. Select a minimum interoperable stack; do not adopt overlapping orchestrators or CRMs without a documented reason.
5. Deliver one complete revenue workflow before broadening the platform: discover prospect → verify evidence → qualify → approve outreach → proposal → payment verification → project → QA → client acceptance.
6. Measure actual time saved, total cost and defects introduced.

## Governance

Resource evaluation is advisory until an authorised owner approves adoption. Integration must use least privilege, explicit data contracts, version pinning and a tested exit path. Production changes, external communications, payments, recurring spend and customer-data mutations remain separately approval-gated.

The resource registry and the capability traceability register are complementary: the former says what may help; the latter says what River Ways must deliver and how that delivery is proven.

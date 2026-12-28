# River Ways — AI Marketing Consultant Platform

**Document ID:** RW-PLATFORM-001  
**Version:** 1.0  
**Status:** Product direction approved; implementation roadmap  
**Product:** River Ways  
**Boundary:** This is the River Ways product. Avenize and its `fabric` repository remain separate.

## 1. Product thesis

River Ways becomes an AI consulting platform for digital marketing: a business can understand its current marketing position, identify the highest-value opportunities, receive a defensible strategy, turn that strategy into approved work, and learn from the results.

The product is not a generic chatbot, prompt library, autonomous spam engine or collection of disconnected marketing tools. It combines structured business context, specialist AI workflows, measurable recommendations, practical execution and human approval.

**Core promise:** Understand your marketing. Find the next best move. Put it into action.

The existing public proposition, **“We engineer demand,”** remains the brand-level expression. The platform makes that promise tangible.

## 2. Primary customer journey

1. **Understand** — create a workspace and describe the business, offer, audience, market, goals, constraints and existing channels.
2. **Diagnose** — run a guided marketing assessment across positioning, website, search/discovery, content, acquisition, conversion and measurement. Separate observed evidence from assumptions and missing data.
3. **Prioritise** — rank opportunities by expected impact, confidence, effort, cost and dependencies. Explain why each recommendation matters.
4. **Plan** — turn approved priorities into a 30/60/90-day growth plan with owners, deliverables, budgets, dependencies and success measures.
5. **Create** — produce reviewable briefs, landing-page recommendations, SEO/GEO content plans, campaign concepts, creative directions and channel plans.
6. **Approve** — require an authorised human to approve external actions, spend, publication, outreach, data access and material changes.
7. **Activate** — execute only through connected, permissioned integrations; otherwise export a clear task or asset for the customer.
8. **Learn** — compare outcomes against baselines, explain what changed, update confidence and recommend the next cycle.

The customer should always be able to see what the system knows, what it inferred, what it recommends, what it has done and what still needs approval.

## 3. Product modules

### A. Business profile and workspace
- Business profile, locations/markets, products, pricing, target audiences and differentiators.
- Goals, constraints, budget range, team roles and approval permissions.
- Evidence locker for supplied files, URLs, analytics exports and connected data.
- Versioned context with source, timestamp and customer correction history.

### B. Marketing diagnostic
- Website and conversion journey review.
- Search visibility, technical SEO and content coverage.
- AI discovery / answer-engine readiness (GEO/AIO) with cited evidence.
- Brand positioning, offer clarity and message consistency.
- Paid, organic, social, email and local discovery assessment where data is available.
- Measurement, attribution and funnel gaps.

Every finding has a severity, evidence/source, confidence, business implication and recommended next step. Never fabricate traffic, ranking, revenue, competitor activity or campaign performance.

### C. Strategy and opportunity engine
- Translate diagnostic findings into ranked opportunities.
- Score impact, confidence, effort, cost, urgency and dependency transparently.
- Explain trade-offs and show assumptions.
- Generate a customer-specific growth strategy and staged roadmap.
- Keep recommendations editable and traceable to source findings.

### D. AI consultant workspace
A conversational interface grounded in the workspace's verified business context. It should answer questions, explain recommendations, compare options and create structured deliverables—not merely return unstructured chat text.

### E. Campaign and content studio
- Campaign briefs, audience/message matrices and creative concepts.
- SEO/GEO content briefs, outlines and editorial calendars.
- Landing-page structure, CRO hypotheses and experiment plans.
- Social/email/ad copy variants with channel-specific constraints.
- Asset requests and review workflows; no fabricated case studies or proof.

### F. Demand intelligence
- Monitor selected, lawful and permissioned sources for relevant market questions and public intent signals.
- Qualify signal relevance and business fit; distinguish public observation from personal data.
- Human-review before contact or outreach.
- Respect source terms, privacy law, platform rules, rate limits and opt-outs.
- No automated unsolicited mass messaging.

### G. Performance and learning
- Connect approved analytics and advertising sources.
- Track agreed KPIs against a baseline and time window.
- Show attribution limits and data freshness.
- Summarise what worked, what did not and what should change.
- Never imply causation where the evidence supports only correlation.

### H. Services and expert support
- Let a customer request River Ways implementation support for strategy, websites, SEO, content, campaigns, analytics or automation.
- Show scope, deliverables, assumptions, price model and approval before purchase.
- Keep consulting recommendations distinct from paid service proposals.

## 4. Specialist AI workflow roles

Use bounded specialist workflows rather than one unconstrained agent:

| Role | Responsibility | Required output |
|---|---|---|
| Marketing strategist | Synthesize business context and goals | Strategy, priorities and trade-offs |
| Market researcher | Research market/category evidence | Sourced landscape and confidence |
| SEO/GEO analyst | Review search and answer-engine visibility | Technical/content findings and cited opportunities |
| Website/CRO analyst | Review page structure and conversion friction | Evidence-led hypotheses and test plan |
| Brand/content strategist | Shape positioning and content direction | Messaging system and editorial briefs |
| Campaign planner | Translate strategy into channel plans | Campaign brief, budget assumptions and KPIs |
| Performance analyst | Interpret connected measurement data | Baseline, trend, caveats and next action |
| Risk/compliance reviewer | Check permissions, claims and action policy | Blockers, required approvals and audit notes |

A coordinator routes work, passes only the context required, reconciles conflicting findings and records provenance. Specialist outputs are drafts until validated. A risk reviewer cannot silently approve its own flagged action.

## 5. Trust, permissions and operating rules

- Tenant isolation: one business workspace must never expose another customer's records.
- Least-privilege access for users, agents and integrations.
- Explicit connection and revocation for every external data source.
- Human approval for publication, outreach, spend, account changes, deletion and other consequential external actions.
- Immutable audit events for recommendations, approvals, tool actions and failures.
- Evidence provenance: source URL/file, retrieval time, relevant excerpt or metric, and freshness.
- Label facts, estimates, hypotheses and AI-generated suggestions distinctly.
- No fabricated performance, testimonials, credentials, client logos or outcomes.
- Data minimisation, retention/deletion policy, export, consent and applicable privacy review before launch.
- Secure secrets management; never expose provider credentials to the browser or model prompts.
- Safe failure: if a connector is unavailable or data is stale, state the limitation and do not invent a result.

## 6. Technical shape

Build as a modular product, not a monolith of agent prompts.

- **Experience layer:** keep the current public marketing site; add an authenticated application area with workspace navigation, diagnostic reports, recommendations, plans, deliverables, approvals and measurement.
- **Identity and tenancy:** authentication, organisation membership, role-based permissions and tenant-scoped records.
- **Application API:** validated server-side endpoints for workspace, diagnostic, plan, content, approvals and integration management.
- **Orchestration:** durable, observable workflows with typed inputs/outputs, bounded retries, idempotency, timeouts and explicit approval pauses.
- **Data:** relational records for organisations, workspaces, users, evidence, findings, recommendations, plans, deliverables, approvals, integrations and audit events; object storage for uploaded assets; retention controls.
- **AI gateway:** provider abstraction, model routing, structured outputs, cost budgets, evaluation and prompt/version tracking.
- **Connectors:** permissioned adapters for analytics, search, ads, CMS and communication systems. Each connector declares scopes, data freshness, supported actions and revocation behavior.
- **Observability:** structured logs, traces, usage/cost monitoring, workflow status and redacted error reporting.
- **Testing:** unit tests for scoring and permissions; integration tests for tenant boundaries and connectors; browser tests for key journeys; adversarial tests for prompt injection and untrusted source content.

Cloudflare can be the deployment foundation where it fits the existing River Ways hosting and operational constraints. Confirm the production account, binding strategy, secrets and preview isolation before provisioning or deploying anything. Do not couple a product decision to a provider-specific implementation prematurely.

## 7. Core domain model

Initial entities:

- `Organisation`, `User`, `Membership`, `Workspace`
- `BusinessProfile`, `Goal`, `Channel`, `Integration`
- `EvidenceSource`, `EvidenceItem`, `DiagnosticRun`, `Finding`
- `Opportunity`, `Recommendation`, `GrowthPlan`, `Task`
- `Deliverable`, `ApprovalRequest`, `ApprovalDecision`
- `Campaign`, `Experiment`, `MetricSnapshot`, `LearningNote`
- `AgentRun`, `ToolInvocation`, `AuditEvent`

All customer-owned records carry an organisation/workspace boundary. AI-generated outputs retain links to their inputs, model/prompt version and validation state.

## 8. Delivery sequence

### Phase 0 — Foundation and product definition
- Confirm target customer segments, onboarding questions, diagnostic rubric and initial service catalogue.
- Define tenancy, permission model, privacy/retention, evidence provenance and audit event schema.
- Create a clickable product flow and test it with real target users.
- Keep the marketing site stable while product architecture is added.

### Phase 1 — Useful diagnostic MVP
- Authentication and isolated workspaces.
- Business profile and evidence upload/URL intake.
- Website + SEO/GEO + positioning diagnostic with sourced findings.
- Opportunity prioritisation and an editable 30-day action plan.
- Exportable report and explicit human review.
- No autonomous publishing, ad spend or outbound messaging.

### Phase 2 — Consulting and creation workspace
- AI consultant grounded in saved workspace evidence.
- Strategy documents, campaign briefs, content plans and landing-page/CRO recommendations.
- Approval queue, assignment and progress tracking.
- Usage limits, transparent costs and customer plan/billing decisions.

### Phase 3 — Connected execution
- Add integrations one at a time, beginning with the sources customers need most.
- Read-only analytics and search integrations before write access.
- Approval-gated publishing and campaign actions.
- Durable workflows, audit logs, retries and rollback/compensation paths.

### Phase 4 — Intelligence and optimisation
- Cross-channel performance views and learning loops.
- Permissioned demand intelligence.
- Experiment tracking and recommendation refinement.
- Multi-workspace agency operations and customer collaboration.

## 9. MVP acceptance criteria

The first release is useful when a real business can:
1. Create a private workspace and complete its business profile.
2. Supply a website and supporting evidence.
3. Receive a diagnostic whose findings link to evidence and disclose confidence/limitations.
4. Understand the top opportunities and why they were prioritised.
5. Generate and edit a practical 30-day plan.
6. Export or share a report without exposing private workspace data.
7. See an audit trail of diagnostic and AI activity.
8. Correct the business context and rerun the affected analysis.
9. Use the product without connecting an external account or authorising any outbound action.

## 10. Explicit non-goals for the first release

- A generic ChatGPT clone with no structured business context.
- Fully autonomous marketing that publishes, spends or contacts people without approval.
- Scraping restricted platforms or bypassing access controls.
- A large connector catalogue before the core diagnostic is useful.
- Unverified claims of guaranteed leads, revenue or ranking.
- Rebuilding CRM, HR, marketplace or general business operating-system features that belong to Avenize or other products.

## 11. Decisions to resolve before production build

- Initial customer: solo/small business, growth-stage team, or marketing agency.
- First geography and applicable privacy/legal requirements.
- Diagnostic scope and which evidence sources are supported at launch.
- AI provider/model policy, budget ceilings and customer data handling.
- Authentication, billing and workspace ownership.
- Hosting, database, object storage, email and observability choices.
- Human review and service-delivery boundaries.


## 12. Implementation status — 28 December 2026

The following groundwork is present on the redesign feature branch:

- Evidence intake metadata contracts for public URL sources, bounded uploads/exports and manual notes, including provenance, digest metadata, pending-review status and an explicit untrusted-content boundary. This remains a pure domain module; no endpoint, file storage, crawler or parser is connected.
- A workspace-authorised evidence registration service boundary that checks the actor's write permission, derives workspace scope from server-resolved workspace context, and uses a server-controlled receipt timestamp. This is not a live HTTP API or database transaction.

- Deterministic evidence validation and opportunity scoring/ranking domain modules.
- A draft growth-plan domain module with date/horizon validation, editable task fields, task-state validation and protected approval requirements.
- Workspace and business-profile domain validation, with permission checks scoped to the actor, organisation and workspace.
- An interactive business-profile concept embedded in the public website. It validates required context in the browser and clearly identifies itself as a concept; it does not save data, crawl websites, connect analytics or generate diagnostic findings.
- Unit and browser tests for the domain rules and the profile concept.

A D1-compatible server repository boundary is now implemented for tenant-scoped workspace access, business-profile reads/upserts and evidence metadata registration. Mutations write audit events in the same D1 batch; active organisation/workspace membership is checked and viewer writes are denied. The repository requires a verified server-side actor ID and is not wired to an HTTP handler or database binding.

A framework-neutral HTTP request adapter is now implemented in `src/server/platform-handlers.js` for profile reads/writes and evidence metadata registration. It requires an injected trusted authenticator, exact configured mutation origins, bounded streamed JSON bodies, and generic unexpected-error responses. Client-supplied actor, organisation and role values are not trusted. Unit tests cover these request boundaries. The adapter is not mounted as a public route and no identity provider is selected.

This is not yet the Phase 1 MVP. There is no production authentication, mounted HTTP route, provisioned database or binding, evidence byte storage/ingestion, website crawler, diagnostic orchestration, report export or live customer data storage. The front-end concept must not be represented as a live authenticated product.

### Next implementation gates

1. Agree initial customer segment and data/privacy requirements.
2. Select and provision an isolated non-production data environment.
3. Select and configure a production-grade identity provider; inject verified principals into the request adapter and mount it only in an isolated preview environment.
4. Provision an isolated non-production D1 database and binding, then add D1 integration tests for tenant isolation, concurrency and audit rollback.
5. Implement evidence byte storage/intake with explicit source provenance and safe handling of untrusted page content.
6. Connect diagnostic runs to validated evidence and opportunity scoring.
7. Persist and export plans/reports with access-control and tenant-leakage tests.
8. Add storage-backed rate limits, monitoring, backups and privacy/retention/export/deletion workflows.
9. Complete accessibility, security and browser journey reviews before any production release.

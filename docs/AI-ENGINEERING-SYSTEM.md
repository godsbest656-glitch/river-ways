# River Ways AI Production and Learning Platform

## Product mandate

Build one controlled operating platform with two commercial outputs:

1. **AI production operations** — research, plan, design, engineer, test, evaluate and maintain digital products and client work.
2. **Course business** — turn validated expertise and repeatable workflows into paid learning products that can be authored, reviewed, published, sold, delivered and improved.

This is a product architecture and staged implementation. Do not describe a capability as operational until its runtime, persistence, UI, security controls and end-to-end tests exist.

## Product surfaces

### 1. Operations control room
- Workspaces for River Ways internal work and separately permissioned client projects.
- Request intake, task decomposition, priorities, owners, due dates and dependency graphs.
- Agent registry with role, capabilities, allowed tools, model configuration and budget limits.
- Run queue with pause, resume, cancel, retry and escalation.
- Live task timeline, traces, artifacts, diffs, evaluations and cost accounting.
- Human approval inbox for sensitive writes, external publishing, spending and releases.
- Operational dashboard for throughput, failure rates, quality, latency and spend.

### 2. Agent production runtime
- Orchestrator turns goals into validated task contracts and dependency plans.
- Specialist roles: researcher, strategist, curriculum designer, instructional designer, writer, designer, frontend engineer, backend engineer, SEO specialist, CRO analyst, QA evaluator and release reviewer.
- Provider-neutral model adapters; no provider lock-in in the domain layer.
- Tool gateway validates identity, task scope, action policy, budgets and approvals before every tool call.
- Sandboxed execution; no unrestricted shell, direct credential exposure or implicit production access.
- Durable task state, checkpoints, retries, idempotency, cancellation and recovery.
- Trace every prompt reference, tool call, artifact, decision, test result and approval without storing secrets or unnecessary personal data.

### 3. Course factory
A course is a versioned product, not a long generated document.

**Course lifecycle**
1. Market and learner research; identify a specific audience, problem and purchase outcome.
2. Positioning, promise, prerequisites and learning outcomes.
3. Curriculum map, module sequence and lesson plans.
4. Lesson production: teaching text, video scripts, slide outlines, demonstrations, exercises, quizzes, projects and downloadable resources.
5. Instructional review: alignment, progression, clarity, workload and assessment quality.
6. Subject-matter and factual review; source and rights checks for third-party materials.
7. Production: video/audio assets, captions, transcripts, graphics, workbooks and accessible exports.
8. Packaging: course landing page, preview lesson, instructor profile, FAQs, pricing and terms.
9. Publication approval and versioned release.
10. Learner feedback, completion, assessment outcomes, refunds and revenue analysis feed the next revision.

**Required course assets**
- Course brief and learner persona.
- Positioning statement and measurable outcomes.
- Curriculum map and lesson plans.
- Authored lesson content and/or production-ready video scripts.
- Slide outlines, practical exercises, quizzes with answer keys and scoring rubrics.
- Capstone/project brief and evaluation rubric.
- Resource/download list with rights and provenance.
- Instructor identity and relevant credentials.
- Accessibility assets: captions, transcripts, alt text and readable documents.
- Landing page copy, preview, FAQs and learner support information.

### 4. Course commerce and learner experience
- Public course catalogue and course detail pages.
- Pricing models: one-time, subscription and cohort; currency-aware price records.
- Checkout and payment-provider adapter, with verified payment webhooks and idempotency.
- Enrolment, learner identity, access entitlements and refund/revocation workflow.
- Learner dashboard, lesson player, progress tracking, bookmarks and downloadable materials.
- Assessments, submissions, feedback and completion criteria.
- Certificates with verifiable identifiers where enabled.
- Transactional email and learner support.
- Revenue, conversion, refund, completion and cohort analytics.

Payment processing, tax, privacy, consumer terms and certificate claims require explicit provider and owner decisions before launch. Do not fake successful payments or enrolments.

### 5. Knowledge and asset library
- Approved reusable knowledge, source references, briefs, templates, prompts and course assets.
- Version history, ownership, licence/rights metadata and retention policy.
- Search and retrieval with workspace-level access controls.
- Clear distinction between verified facts, hypotheses, generated drafts and approved claims.

## Core architecture boundaries

- Domain contracts remain provider-neutral.
- Model calls go through adapters and budget/rate controls.
- All tools go through a policy-enforcing gateway.
- Durable persistence is required for tasks, approvals, runs, course versions, learners, payments and audit events.
- Secrets are held by a credential broker and never placed in agent prompts or trace payloads.
- External publication, money movement, destructive actions and production releases require explicit approval.
- Production deployment remains owner-controlled.
- Client workspaces must not share private context or assets by default.

## Course data contract

The initial course contract lives in `scripts/course-factory/course-contract.mjs`. It validates:
- Stable course, module and lesson identifiers.
- Audience, level, language, outcomes and structured pricing.
- Ordered modules, lessons and authored content sections.
- Supported section types: lesson text, video script, slide deck, exercise, quiz, project, download and reading.
- Quiz question presence and authored content or an asset reference.

Publication readiness is a separate gate. A valid draft is not automatically sellable. The initial readiness gate checks curriculum depth, minimum lesson count, authored lesson material, assessment, applied project, instructor details, completion criteria and disclaimer.

## Current implementation status

Implemented in this feature stack:
- Task contract validation and path scope checks.
- Policy decisions and explicit production-deployment denial.
- Expiring, exact-operation approval receipts (initial replay protection is process-local only).
- Redacted JSONL trace writer.
- Structured course contract and publication-readiness evaluator.
- Deterministic tests for these domain contracts.

Not yet operational:
- Durable database and migrations for platform entities.
- Auth, workspace isolation, roles and permission administration.
- Model provider adapters, orchestrator, durable queues and specialist agent execution.
- Sandboxed tool gateway and durable approval/replay protection.
- Run/trace UI, evaluator service, metrics and cost controls.
- Course authoring UI, asset storage, media processing and version management.
- Catalogue, checkout, payment webhooks, learner portal, progress, assessments and certificates.
- Production monitoring, backup/restore, incident response and operational runbooks.

## Delivery sequence

1. **Secure foundation:** repair and pass current CI; harden contracts and approval semantics.
2. **Runtime kernel:** durable task state, orchestrator, tool gateway, agent registry, execution adapters and evaluator.
3. **Course factory:** research brief → curriculum → lessons/assets → quality review → versioned course package.
4. **Course storefront:** catalogue, product pages, payment adapter, enrolment and learner experience.
5. **Operations control room:** run management, approvals, traces, quality and cost dashboards.
6. **Pilot and launch:** one internally produced course, test purchases, learner acceptance testing, support and rollback procedures.

Each stage must have working end-to-end tests and evidence before the next stage is treated as complete.

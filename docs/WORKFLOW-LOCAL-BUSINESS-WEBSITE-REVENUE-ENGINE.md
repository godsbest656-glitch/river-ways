# River Ways — Local Business Website Revenue Engine

**Status:** Implementation specification / first commercial workflow  
**Date:** 24 December 2026  
**Owner:** River Ways  
**Product boundary:** River Ways only. Not Avenize / fabric.

## 1. Commercial objective

Create a repeatable, evidence-led service that identifies independent local businesses with observable digital booking or enquiry friction, prepares a private one-page website demonstration, converts qualified prospects into accepted paid engagements, invoices them, verifies payment, delivers the website and records collected revenue.

The workflow must optimise for **verified paid customers and successfully delivered websites**, not raw lead volume, generated mockups or outreach activity.

A weak website or missing booking link is a conversion-risk signal, not proof that bookings have been lost. All diagnostic language must distinguish observed facts from hypotheses and estimates.

## 2. Initial operating assumptions

- Initial pilot geography: Lagos, Nigeria. Geography must be configurable per campaign.
- Initial target: independent, customer-facing local service businesses where customers commonly call, message, request a quote or book an appointment.
- Candidate verticals for the pilot: salons/barbers, beauty and wellness studios, auto services, event venues/vendors, clinics only after appropriate privacy review, restaurants only where direct booking/order intent is relevant, and other appointment-led services.
- Exclude chains/franchises unless explicitly included; exclude businesses with a strong, functioning booking funnel unless a specific gap is evidenced.
- Default batch size: 20 candidates per research run; operator may change it.
- Outreach is draft-only until an authorised human approves the exact recipient, channel and message.
- No website is published, domain is changed, business profile is edited, or customer is contacted without the required permission.
- Price, currency, tax treatment, deposit policy, turnaround, revisions, hosting and maintenance are owner-configured commercial settings. Do not invent these values.

## 3. End-to-end funnel

`CAMPAIGN_DEFINED`
→ `CANDIDATE_DISCOVERED`
→ `SOURCE_VERIFIED`
→ `CONVERSION_DIAGNOSED`
→ `QUALIFIED`
→ `DEMO_GENERATED_PRIVATE`
→ `OUTREACH_DRAFTED`
→ `OUTREACH_APPROVED`
→ `CONTACTED`
→ `REPLIED`
→ `DISCOVERY_CONFIRMED`
→ `PROPOSAL_SENT`
→ `PROPOSAL_ACCEPTED`
→ `INVOICE_ISSUED`
→ `PAYMENT_PENDING`
→ `PAYMENT_VERIFIED`
→ `PROJECT_CREATED`
→ `CONTENT_COLLECTED`
→ `WEBSITE_BUILT`
→ `QA_PASSED`
→ `CLIENT_APPROVED`
→ `PUBLISHED`
→ `HANDOVER_COMPLETE`
→ `CLOSED_WON`

Terminal or exception states: `DISQUALIFIED`, `UNCONFIRMED`, `DUPLICATE`, `DO_NOT_CONTACT`, `NO_RESPONSE`, `DECLINED`, `PROPOSAL_EXPIRED`, `PAYMENT_FAILED`, `REFUNDED`, `BLOCKED`, `CANCELLED`, `DELIVERY_FAILED`.

Every transition is server-validated, attributable and audited. A stage cannot be skipped merely because an agent says it has completed it.

## 4. Stage contracts

### Stage A — Campaign definition
**Actor:** owner/operator.  
**Inputs:** geography, vertical, target count, independent-business rule, source policy, minimum qualification score, budget and campaign dates.  
**Output:** versioned campaign brief and approved research limits.  
**Gate:** owner approves the campaign and any paid data/API budget.

### Stage B — Discovery
**Tools/resources:** Google Maps Scraper, LeadHunt, LeadForge, Firecrawl and approved public search/listing sources. Use only after assessing maintenance, licence, source terms, rate limits and cost.  
**Collect:** business name, category, public location, official website if listed, public business phone, public WhatsApp if explicitly published, public contact page, listing URL, source, retrieval timestamp.  
**Rules:** one row per independent business/location; deduplicate by normalized name + location + domain/phone where available. Never infer email, personal contact details or business facts.  
**Output:** candidate record with source evidence.

### Stage C — Verification and conversion diagnosis
Inspect the business's official site and public booking/contact path. Record observations with URL, timestamp and screenshot/evidence reference where available.

**Observable signals (score individually):**
- No official website found on checked sources.
- Website unavailable or domain broken at time checked.
- Mobile layout or tap targets materially obstruct contact/booking.
- No clear primary CTA for call, WhatsApp, enquiry or booking.
- Booking/contact link broken, hidden or leads to an unusable path.
- Services, location, opening hours or next steps are unclear.
- No service-specific landing page or useful booking information.
- Trust information (real address, policies, genuine reviews) is difficult to find.
- Slow or inaccessible experience confirmed by an actual test.

**Evidence levels:**
- `OBSERVED`: directly checked and recorded.
- `INFERRED`: plausible interpretation; label as hypothesis.
- `UNKNOWN`: not checked or could not be verified.

Do not claim lost bookings, lost revenue, poor reputation or low conversion without business-owned analytics or explicit confirmation. Reviews can inform customer friction but are not proof of booking loss.

### Stage D — Qualification
Use an explainable score, not an opaque AI score. Suggested 100-point rubric:
- Evidence of booking/enquiry friction: 0–35.
- Fit for a one-page conversion website: 0–20.
- Business appears active and legitimate: 0–15.
- Public, appropriate business contact route: 0–10.
- Clear service/offer/location information available: 0–10.
- Ability to produce a useful private demo from public/licensed assets: 0–10.

Suggested bands: 70–100 priority; 50–69 manual review; below 50 do not pursue. Hard disqualifiers override score: unverifiable business, duplicate, do-not-contact/opt-out, prohibited category, no lawful/appropriate contact path, or no defensible evidence.

Every score line must link to evidence. Operator can override with reason. Store rubric version.

### Stage E — Private one-page demo
Generate a private, clearly labelled concept—not an official business website. Use only public facts that have been checked, owner-provided material, or properly licensed assets. Do not copy protected photos, logos, testimonials, reviews or competitor content. Do not invent prices, credentials, awards, guarantees, availability or customer outcomes.

**One-page structure:**
1. Hero: business name and accurate service proposition; primary call/WhatsApp/booking CTA.
2. Services: only verified services; placeholders clearly marked internally where confirmation is needed.
3. Why choose this business: only substantiated differentiators.
4. Gallery: licensed/owner-supplied images, otherwise neutral placeholders.
5. Booking/contact: working click-to-call, WhatsApp with approved public number, enquiry or existing booking link.
6. Location/hours: verified address, map link and hours.
7. Trust: genuine, permissioned testimonials/reviews only; otherwise omit.
8. Footer: business identity and privacy/contact information as appropriate.

**Demo QA:** mobile-first, keyboard accessible, responsive, fast, semantic, SEO metadata, no broken links, CTA tested, form abuse protection, no secret leakage. Private preview must be access-controlled or unlisted with expiry; no indexing. Record demo version and evidence.

### Stage F — Outreach and sales
Prepare a short, personalised message that:
- names one or two observed friction points with links;
- describes the one-page concept as a private demonstration;
- states that the diagnostic is based on public observations, not verified booking-loss data;
- offers a short conversation and a transparent fixed-scope proposal;
- includes River Ways identity and a simple opt-out.

Use published organisational contact channels only. Respect applicable Nigerian privacy, direct-marketing, platform and communications rules; maintain suppression/opt-out lists. No bulk unsolicited automation. No send until human approval of exact copy, recipient and channel.

Track delivery only when the provider confirms it; do not equate drafted/sent with read.

### Stage G — Proposal, invoice and payment
Proposal must bind to a versioned scope:
- one-page website deliverables and page sections;
- content/assets supplied by client vs River Ways;
- included revisions and exclusions;
- domain, hosting, SSL, forms, booking/WhatsApp integrations;
- delivery timeline and client dependencies;
- support/maintenance and renewal terms;
- total amount, currency, taxes/fees if applicable, payment schedule and validity;
- acceptance and cancellation/refund terms.

Invoice is created only after proposal acceptance or other explicitly approved commercial trigger. Invoice number is unique. Payment provider integration is selected by owner; do not assume one is connected. Store provider reference, amount, currency, timestamp, status and webhook verification. Manual payment verification requires an attributable finance operator and evidence. Never mark paid from a client claim or screenshot alone.

For a small fixed-scope product, owner may configure full upfront payment. If using a deposit/balance model, configure exact percentages and due milestones. Project generation is gated by verified required payment.

### Stage H — Production and delivery
After payment gate:
1. Create engagement and project from accepted proposal version.
2. Collect approved logo, images, services, copy, contact details, hours, location, booking URL, domain access/ownership confirmation and privacy requirements.
3. Generate implementation plan and tasks.
4. Build from a reusable, accessible one-page template system; customise brand, content, conversion path and visuals.
5. Run automated and human QA.
6. Send private preview to client.
7. Record approval against exact version.
8. Publish only after client authorises destination/domain and release.
9. Verify live URL, TLS, forms/CTA, analytics consent settings, metadata and redirects.
10. Handover credentials securely, source/export, domain ownership, hosting terms and support contact. Never send secrets in email or chat.

### Stage I — Revenue and learning
Track funnel counts and conversion rates from persisted records:
- candidates discovered;
- source-verified;
- diagnosed;
- qualified;
- demos produced;
- outreach approved/sent;
- positive replies;
- discovery calls;
- proposals;
- accepted proposals;
- invoices;
- verified payments;
- websites delivered;
- refunds/chargebacks;
- collected revenue, direct costs and gross margin.

Report denominators, date range, currency and source. Separate quoted, contracted, invoiced, collected and recognised revenue. Do not report projected value as cash collected.

## 5. Core records / data model

Minimum entities:
- `campaigns`: ICP, geography, vertical, rules, rubric version, budget, owner, status.
- `businesses`: canonical business identity, category, location, website, public channels, dedupe key.
- `source_observations`: business_id, source URL/provider, observed field, evidence, retrieval time, confidence, status.
- `diagnostics`: business_id, checks, observed friction, hypothesis, unknowns, evidence refs, score, rubric version.
- `prospect_decisions`: qualification outcome, operator, override reason, timestamp.
- `demo_sites`: business_id, private preview URL, version, expiry, asset rights, QA state.
- `outreach_drafts`: recipient channel, public source, copy version, approval, send result, opt-out status.
- `interactions`: calls, replies, meetings, notes, next action, owner.
- `proposals` / `proposal_versions`: line items, scope, price, terms, acceptance evidence.
- `invoices`: unique number, proposal version, amount, currency, due date, status.
- `payments`: invoice_id, provider reference, amount, currency, verification source, status, timestamps.
- `engagements` / `projects`: accepted scope, payment gate, owner, milestones, status.
- `website_jobs`: brief, template/version, tasks, attempts, outputs, QA, client approval.
- `publication_records`: approved destination, version, publish action, provider receipt, live URL, verification.
- `audit_events`: actor, action, entity, before/after, timestamp, correlation ID, approval/evidence references.
- `suppression_records`: business/contact channel, reason, source, timestamp, campaign scope.

All business-owned records must have organization/tenant scope where appropriate. Enforce authorization server-side. Do not expose prospect research or internal notes in the client portal.

## 6. Agent roles and permissions

| Agent | Allowed | Not allowed without human approval |
|---|---|---|
| Discovery agent | Search approved public sources; propose candidate records | Contact businesses; bypass logins/CAPTCHAs |
| Verification agent | Fetch public sites; record observations and evidence | Claim bookings/revenue losses without proof |
| Qualification agent | Apply rubric; explain score | Override hard disqualifiers or contact |
| Demo agent | Generate private concept using approved inputs/assets | Publish, impersonate business, use unlicensed content |
| Sales assistant | Draft personalised outreach, proposals and follow-ups | Send messages, negotiate/commit terms |
| Finance assistant | Prepare invoice and reconcile provider evidence | Mark paid without verified evidence; refund/charge |
| Build agent | Create code/assets in isolated project scope; run tests | Access unrelated client data, deploy or change DNS |
| QA agent | Test preview, accessibility, links, forms and performance | Approve on behalf of client |
| Workflow orchestrator | Assign, schedule, retry safely and escalate | Expand agent permissions or bypass approval |

All agents require task contracts, scoped tools, budgets, deadlines, stop conditions, traces and independent acceptance checks.

## 7. Required integrations and resource selection

Evaluate existing user-supplied resources before adding dependencies:
- LeadHunt, Google Maps Scraper, LeadForge and Firecrawl for discovery and source evidence.
- TinyFish find-leads for structured prospect research; use its evidence and verification rules.
- Chatwoot or existing CRM capabilities for interaction history, only if fit and operating cost justify it.
- Resend for email only if the existing River Ways integration is verified and sender/domain configuration is approved.
- Postiz or official platform APIs for later publishing; not needed for the first paid website workflow.
- Existing React/Vite and Cloudflare/D1/Resend foundations should be audited before new infrastructure.
- Existing design ecosystem (React Bits, Vanta UI, ScrollTide, ScrollShaders, MotionSites, etc.) is a reference pool; adopt only licensed, maintained components that fit the one-page conversion template and performance/accessibility budgets.
- Creative tools (Remotion and related) are not required for the first release.
- Agent frameworks (Paperclip, agency-agents, Claude Code ecosystem, etc.) are optional orchestration resources, not prerequisites for proving the commercial workflow.

For every dependency record purpose, owner, licence/terms, maintenance, data accessed, security review, cost/quota, fallback and test evidence. No new paid service or subscription without owner approval.

## 8. First release: smallest sellable workflow

Do not attempt full autonomous agency operations in the first slice.

**MVP-1**
1. Operator creates a Lagos campaign and target vertical.
2. Research run imports up to 20 candidates with source evidence.
3. Operator verifies diagnosis and qualification.
4. System generates a private demo from a controlled template.
5. Operator reviews and approves a personalised outreach draft.
6. Operator records reply and discovery outcome.
7. System generates versioned proposal and invoice after acceptance.
8. Finance operator verifies payment.
9. Project is created and client assets are collected.
10. Team builds, QA-checks, previews and obtains client approval.
11. Authorized operator publishes and records live verification.
12. Dashboard reports actual funnel and cash metrics.

**Explicitly deferred:** autonomous mass outreach, automated payment collection without selected provider, multi-page builds, complex booking integrations, social publishing, AI-generated customer claims, auto-deployment to client domains, and autonomous refunds.

## 9. Acceptance tests

- Candidate cannot be qualified without supporting source evidence.
- Missing website on one directory alone is labelled unconfirmed until corroborated.
- A diagnostic never states "lost bookings" unless the business supplied supporting data.
- Duplicate business records are merged/flagged without losing source history.
- Opted-out records are suppressed from every later campaign.
- Demo preview is private, labelled as a concept and not indexed.
- No unlicensed images, copied testimonials or invented business facts appear.
- Outreach cannot be sent without approval of exact recipient, channel and content.
- Proposal acceptance binds to an immutable version.
- Invoice cannot be issued for an unaccepted proposal unless an authorized exception is recorded.
- Payment cannot become verified without provider confirmation or controlled manual evidence.
- Duplicate webhooks/payments do not create duplicate paid states or projects.
- Project cannot pass payment gate without verified required payment or an authorized exception.
- Client can access only their own proposal, invoice, project and deliverables.
- Website cannot publish without exact-version client approval and publication authorization.
- Published status requires provider/deployment receipt and live URL verification.
- Every state change has actor, timestamp and audit event.
- Funnel reports reconcile to source records and distinguish cash collected from pipeline value.

## Implementation status note — 27 December 2026

The branch now contains an evidence-backed v1 qualification evaluator and migration-level commercial gates in `0005_commercial_workflow_integrity.sql`. These enforce proposal-version acceptance before invoice issuance, payment-verification evidence, paid-invoice reconciliation, accepted proposal immutability and website-job payment eligibility. The Python migration validator exercises both valid and rejected paths.

This is a foundation increment only. It does not yet provide an authenticated operator API, a prospect research/import interface, an outreach provider, a proposal/invoice UI, payment-provider webhooks, or a project-delivery dashboard. No D1 environment has been migrated. Those are subsequent implementation slices and must be verified independently.

## 10. Implementation sequence

1. Audit current branch and existing enquiry/lead migrations, agent runtime and tests.
2. Map existing tables and APIs to the entities above; reuse and extend rather than duplicate.
3. Add campaign, prospect evidence, diagnostic and qualification records.
4. Implement private demo generation and QA from a small controlled template library.
5. Implement outreach drafts, approvals, suppression and interaction tracking.
6. Implement versioned proposals, invoice records and payment verification adapter.
7. Implement paid-project creation and website delivery lifecycle.
8. Add end-to-end tests for the entire first-sale journey.
9. Add operator dashboard from real records only.
10. Run preview and production readiness gates; production release remains separately owner-authorized.

**Definition of success:** a real, independently verified business becomes a qualified prospect; receives an authorised proposal; accepts a clear scope; pays an accurately issued invoice; receives a working, approved one-page website; and River Ways can reconcile the collected payment and delivery evidence.

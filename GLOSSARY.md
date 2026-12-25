# River Ways Domain Glossary

This glossary is the shared vocabulary for product, operations, engineering, and AI agents. Prefer these terms in specifications, code, tickets, database fields, and reports.

| Term | Meaning |
|---|---|
| River Ways | The agency and operating platform. Always two words. |
| Avenize | A separate business product and repository; never merge its data, code, deployment, or roadmap into River Ways. |
| Public website | The public acquisition, service explanation, and trust surface. |
| Operator workspace | Internal workspace used by authorised River Ways staff to manage prospects, clients, delivery, and operations. |
| Client workspace | A tenant-scoped surface exposing only that client's authorised projects, records, reviews, approvals, and deliverables. |
| Prospect | A candidate organisation or business being researched; not yet necessarily verified or qualified. |
| Evidence | A source-linked observation with retrieval time, provenance, and confidence. |
| Observed | Directly supported by a source or system record. |
| Inferred | A reasoned hypothesis derived from observations; never present it as a fact. |
| Unknown | Information not established by available evidence. |
| Qualified prospect | A prospect that meets the explicit campaign rubric and disqualifier checks. |
| Permission / consent | A documented lawful basis and channel-specific permission state for a defined purpose; public availability alone is not consent. |
| Suppression | A persistent restriction preventing a prohibited or opted-out contact from being messaged. |
| Workflow | A durable, stateful business process with an owner, transitions, deadlines, events, and recovery rules. |
| Task contract | A bounded unit of work defining objective, allowed scope, acceptance criteria, risk, and stop conditions. |
| Agent | A scoped software worker that acts under policy; never an implicit administrator. |
| Approval receipt | An attributable, expiring, single-use approval bound to an exact action, target, version, and payload. |
| Audit event | An attributable record of a consequential action and its outcome. |
| Trace | A technical execution record used to inspect task and tool behaviour, with secrets and private data redacted. |
| Draft | Generated or prepared content that has not been authorised for external use. |
| Approved | An exact version or payload authorised by the required human. |
| Published | Confirmed by the destination provider or live environment; a scheduled or attempted action is not published. |
| Verified | Acceptance criteria have been checked and evidence recorded in a named environment. |
| Quoted revenue | Value proposed to a prospect or client; not a commitment or cash receipt. |
| Contracted revenue | Value accepted under an agreed scope and terms. |
| Invoiced revenue | Amount billed; not necessarily collected. |
| Collected revenue | Funds confirmed received and reconciled. |
| Payment verified | Payment confirmed by provider evidence or an attributable controlled verification process. |
| Production release | An owner-authorised change serving real users on the canonical production environment. |
| Vertical slice | A small, end-to-end increment that delivers a user-visible or operational outcome across the necessary layers. |

## State language

Use explicit states. Do not collapse these pairs:
- configured ≠ connected;
- connected ≠ operational;
- attempted ≠ succeeded;
- generated ≠ reviewed;
- approved ≠ published;
- completed ≠ verified;
- quoted ≠ contracted ≠ invoiced ≠ collected.

If a term is not defined here, propose a definition in the relevant specification or ADR before introducing it into core data models.

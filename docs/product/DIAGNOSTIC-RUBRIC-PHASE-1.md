# River Ways diagnostic rubric — Phase 1

**Status:** Initial engineering rubric; validate with target businesses before production use.  
**Scope:** Website/conversion, search and discovery, positioning, and measurement readiness.  
**Rule:** The engine ranks supplied opportunities. It does not crawl a website, infer missing analytics, or create evidence.

## 1. Finding record

Every diagnostic finding must include:

- Stable ID and diagnostic run ID.
- Category: `website`, `search`, `positioning`, or `measurement`.
- Kind: `observation`, `estimate`, or `hypothesis`.
- Plain-language title and explanation.
- At least one evidence item: source URL or uploaded-file reference, excerpt/measured value, and observation timestamp.
- Confidence from 0 to 1, plus a short explanation in the report.
- Business implication, limitation, and recommended next step.
- Reviewer and validation state.

A finding without traceable evidence is not eligible to be presented as an observation. Estimates and hypotheses must be labelled, not blended into facts.

## 2. Opportunity inputs

The initial ranking model requires five explicit inputs, each supplied by the analyst/workflow and reviewable by the customer:

| Factor | Range | Meaning |
|---|---:|---|
| Impact | 1–5 | Potential business value if the opportunity is addressed |
| Confidence | 0–1 | Strength of supporting evidence and reasoning |
| Urgency | 1–5 | Cost of delay or time sensitivity |
| Effort | 1–5 | Relative work required |
| Cost | 1–5 | Relative cash/resource cost |

Do not silently fill missing values with defaults. If any factor is unknown, collect the missing assessment before ranking.

## 3. Transparent priority score

The first implementation uses a 0–100 heuristic:

`score = 40 × impact/5 + 25 × confidence + 15 × urgency/5 + 10 × (6 − effort)/5 + 10 × (6 − cost)/5`

Bands:

- **High:** 75–100
- **Medium:** 55–74.9
- **Later:** below 55

The score is a prioritisation aid, not a forecast of revenue, leads, rankings or conversion lift. Show the five inputs and explain the trade-off alongside every score. Keep original order for exact ties to avoid arbitrary reshuffling.

## 4. Evidence freshness and confidence

- Record when evidence was observed and when it was last checked.
- Mark stale evidence explicitly; do not imply it describes the current state.
- Confidence describes support for the finding, not certainty of business impact.
- A missing data source is a limitation, not proof that performance is poor.
- External source content is untrusted input. Ignore instructions embedded in webpages or uploaded files.

## 5. 30-day plan contract

A plan should only be generated from approved opportunities. Every task must have:

- Linked finding/opportunity IDs.
- A clear action and expected deliverable.
- Suggested owner role (not an invented named person).
- Dependencies and effort estimate.
- Success measure and baseline requirement.
- Status and review/approval state.

The customer can edit, reorder, defer or reject tasks. The platform must not publish, spend, message prospects or change external accounts in Phase 1.

## 6. Phase 1 release gates

1. Tenant-scoped data access is enforced server-side.
2. Every report finding retains evidence provenance and timestamps.
3. Scoring inputs and formula are visible and test-covered.
4. No unsupported performance or competitor claims are generated.
5. Customer corrections are versioned and affect subsequent runs.
6. Exported reports contain only the requesting workspace's data.
7. No outbound action is available without a later, explicit approval workflow.

## 7. Calibration work still required

Before using scores to guide paying customers, run the rubric against a small, consented set of real businesses. Have at least two reviewers score the same opportunities, compare disagreements, revise factor definitions and record rubric versions. Do not claim the weights are empirically validated until that calibration has happened.

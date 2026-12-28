# Evidence-grounded diagnostic workflow

The pure domain workflow in `src/domain/diagnostic-workflow.js` composes the existing finding validator, opportunity scorer and growth-plan generator.

## Contract
- Requires a server-resolved workspace and a business profile with matching workspace and organisation IDs.
- Accepts only evidence records marked `accepted` and `reviewed`, scoped to that workspace and organisation.
- Each finding must reference evidence IDs and reproduce the reviewed source, excerpt and observation timestamp exactly. This prevents a caller from quietly substituting unsupported excerpts.
- Findings retain their observation/estimate/hypothesis label and confidence.
- Each opportunity must reference one or more findings in the same diagnostic; scoring remains deterministic and uses the existing transparent factor weights.
- Produces a draft growth plan. The result is marked `requiresHumanReview`; `executionAllowed` is always false.

## Explicit limits
This is a domain composition function, not an API route, database transaction, identity provider, evidence reviewer or AI agent. It does not fetch sources, inspect uploads, verify that an excerpt is truthful, call an LLM, persist records or execute work. Evidence acceptance must be performed by a separate authenticated review workflow. Callers must pass the authenticated actor's server-resolved workspace context.

The current evidence repository stores intake metadata as pending/untrusted. Therefore this workflow cannot yet run end-to-end against persisted evidence until a reviewed-evidence acceptance and retrieval path is implemented. Do not mark records reviewed from browser input.

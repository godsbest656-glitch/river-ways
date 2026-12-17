# River Ways AI Engineering System

## Purpose

Create a controlled engineering system in which specialist agents can contribute to the River Ways website while task scope, quality, security and release authority remain explicit.

This implementation is informed by the learning patterns in [AI Engineering from Scratch](https://github.com/rohitg00/ai-engineering-from-scratch): build small mechanisms, test failure cases, inspect traces and retain reusable artifacts. It does not import the course repository or add a model-provider dependency.

## Operating model

1. Owner defines priorities, approves sensitive operations and controls production release.
2. Orchestrator converts a request into validated task contracts.
3. Specialist agents receive only their task contract and scoped tools.
4. The policy firewall checks every read/write/action request.
5. Trace events record task lifecycle, tool calls, file changes, evaluations and errors.
6. Independent evaluators run build, browser, accessibility, performance, API and repository-specific checks.
7. A task is complete only when its acceptance criteria have evidence.

## Task contract

Each task must include:
- `id`: stable lowercase slug.
- `objective`: observable outcome.
- `scope.paths`: repository-relative allowed paths.
- `acceptance`: testable conditions.
- `risk`: low, medium, high or critical.
- Optional `stop_conditions`: reasons to stop and request owner input.

Example:

```json
{
  "id": "improve-service-page",
  "objective": "Improve service page clarity and enquiry conversion",
  "scope": { "paths": ["src/", "tests/"] },
  "acceptance": ["Production build passes", "Mobile enquiry journey passes"],
  "risk": "medium",
  "stop_conditions": ["Required copy or pricing decision is unknown"]
}
```

## Permission model

- Reads and writes are limited to the task's declared path scope.
- Unknown actions are denied.
- External writes, destructive actions and secret access require owner approval.
- Production deployment is denied to agents. It remains a separate owner-controlled release action.
- Approval receipts are bound to the exact action, target and payload, expire, and can be consumed once.
- The initial implementation is a policy primitive, not an operating-system sandbox. A future runtime must enforce it at every tool boundary; agents must not receive raw credentials or unrestricted shell access.

## Trace model

Store JSONL events outside public website assets. Events should include task ID, timestamp, event type, tool name, target, result, duration, changed paths and evaluation evidence as applicable. Secret-like fields and bearer values are redacted before writing.

Do not log raw customer enquiry contents, access tokens, credentials or private client data.

## Evaluation gates

A future orchestrator should require:
- Task contract validation.
- Diff scope validation.
- `npm run check`.
- `npm run test:api` and `npm run test:portfolio`.
- `npm run test:e2e` and axe checks.
- Lighthouse and dependency audit where configured.
- Human review for design quality, content truthfulness and high-risk changes.

Passing a build alone is not sufficient evidence of completion.

## Current implementation status

Implemented in this branch:
- Task contract validation.
- Scoped read/write policy decisions.
- Exact-request, expiring, single-use approval receipts.
- Explicit denial of agent production deployment.
- Redacted JSONL trace writer.
- Node test coverage for core failure cases.

Not yet implemented:
- Model-provider adapter or agent loop.
- Orchestrator and task queue.
- Sandboxed tool execution.
- Durable approval storage and identity verification.
- Trace viewer and metrics.
- Independent evaluator agent and automated task planner.

These are intentionally separate follow-on steps. The current primitives must not be described as a complete autonomous agent platform.

---
name: river-ways-engineering
description: Apply River Ways engineering rules and route substantial development work through the approved specification, ticket, implementation, test, review, and release workflow.
---

# River Ways Engineering

Use this skill for substantial implementation, architecture, integration, debugging, or repository maintenance.

## Before changing code

1. Read the root `AGENTS.md`.
2. Read `GLOSSARY.md` and the relevant product specification, capability register, and architecture decision records.
3. Inspect the exact branch, source files, package scripts, migrations, tests, and deployment assumptions. Do not infer implementation from documentation or branch names.
4. Run the existing baseline checks where the environment permits. Record failures before editing.
5. Identify the user outcome, affected module boundaries, data ownership, risk, and acceptance evidence.

## Engineering workflow

Use Matt Pocock's skills when installed in the coding environment:

- `setup-matt-pocock-skills`: once per repository.
- `grill-with-docs`: align terminology, domain model, and decisions for meaningful changes.
- `to-spec`: create a focused implementation specification from the agreed request.
- `to-tickets`: split multi-slice work into dependency-aware vertical tickets.
- `wayfinder`: map work that spans multiple sessions or has unresolved decision dependencies.
- `implement` or `implement-spec`: implement only the agreed scope.
- `tdd`: write a failing test, implement the smallest passing change, then refactor.
- `code-review`: independently review both specification fidelity and code quality before a PR.
- `diagnosing-bugs`: reproduce, minimise, instrument, fix, and regression-test defects.
- `improve-codebase-architecture`: periodically identify deep-module and coupling improvements.

Do not invoke every skill for every task. Choose the smallest workflow that fits the risk and size. Small, clear fixes may go directly through TDD and review. Do not re-interview the owner when the current specification already resolves the decision.

## River Ways architecture constraints

- Preserve the established React + Vite and Cloudflare Pages / Pages Functions / D1 foundation unless an ADR justifies a change.
- Keep River Ways separate from Avenize / `fabric`.
- Treat D1 as the current data foundation only after verifying the actual target schema and migration history.
- Keep public website, internal operator workspace, and client workspace behind separate authorization boundaries.
- Agents are scoped workers, not administrators. Enforce task scope and permissions at every tool boundary.
- Never allow agents to deploy to production, alter DNS, access secrets, send unapproved external communications, issue refunds, or make unapproved financial commitments.
- Bind approvals to the exact action, target, version, and payload. Expire and consume approvals once.
- Keep customer data and secrets out of traces, prompts, test fixtures, and public assets.
- Distinguish observed facts, inferences, unknowns, drafts, approvals, external execution, and verified outcomes.

## Verification

Run the checks that exist in the current branch, not checks copied from an old report. At minimum, inspect and run applicable scripts such as:

- `npm run check`
- `npm test`
- `npm run test:e2e`
- `python scripts/validate_skills.py .agents/skills`
- `python -m unittest discover -s tests -p "test_*.py"`

Do not claim a command passed unless its output was observed. For workflow features, test success, denial, retries, duplicate delivery, expiry, cancellation, and recovery. For UI work, verify the real browser journey and accessibility; a successful build is not browser evidence.

## Completion report

Report:
- changed files and purpose;
- user outcome delivered;
- exact commands run and observed results;
- acceptance criteria passed and not passed;
- unresolved dependencies and owner decisions;
- branch and commit;
- preview evidence, if actually produced.

Never merge or deploy to production without explicit owner authorization.

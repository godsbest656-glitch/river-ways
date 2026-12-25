# River Ways — Development Skills and Tooling

**Status:** Adopted as the development workflow baseline on this topic branch  
**Repository:** `godsbest656-glitch/river-ways`  
**Scope:** River Ways only; Avenize / `fabric` remains separate.

## Decision

Use a small, composable development toolchain rather than stacking several competing agent frameworks:

1. **Matt Pocock — Skills for Real Engineers** for requirement alignment, domain modelling, specifications, tickets, TDD, architecture improvement, debugging, and independent code review.
2. **Cloudflare Skills** for accurate implementation guidance for the existing Cloudflare Pages, Pages Functions, D1, Workers, Queues, Workflows, security, and Agents SDK platform.
3. **River Ways project skills** for this repository's brand, existing codebase, UI, and quality constraints.
4. **Existing test and CI tooling** for executable evidence: Node tests, Playwright, axe, Lighthouse CI, Python skill validation, and GitHub Actions.

These tools guide development. They do not replace architecture decisions, acceptance tests, security review, or owner approval.

## 1. Install the upstream engineering skills

The official Matt Pocock repository is MIT-licensed: https://github.com/mattpocock/skills

For Codex, use the upstream plugin marketplace instructions:

```bash
codex plugin marketplace add mattpocock/skills
codex plugin add mattpocock-skills@mattpocock
```

Start a new Codex session, then run `/setup-matt-pocock-skills` once in this repository.

Setup choices for River Ways:
- Issue tracker: GitHub issues in `godsbest656-glitch/river-ways`.
- Domain vocabulary: root `GLOSSARY.md`.
- Architecture decisions: `docs/adr/`.
- Product and operating specifications: existing files under `docs/`.
- Ticket workflow: use dependency-aware vertical slices; never create a single giant implementation ticket.

If using another compatible coding agent, follow the install method in the upstream README: https://github.com/mattpocock/skills#readme. Do not install the plugin and a second copy of the same skills into the same agent.

## 2. Skill selection by development task

| Development need | Skill / tool | Required outcome |
|---|---|---|
| Align on a meaningful change | `grill-with-docs` | Shared terminology, constraints, and decisions |
| Define implementation | `to-spec` | Testable specification |
| Break down work | `to-tickets` | Small vertical tickets with dependency edges |
| Multi-session programme | `wayfinder` | Durable decision and delivery map |
| Build feature | `implement` / `implement-spec` | Scoped implementation |
| Test-first coding | `tdd` | Red → green → refactor |
| Architecture improvement | `improve-codebase-architecture`, `codebase-design` | Deeper modules and smaller interfaces |
| Debugging | `diagnosing-bugs` | Reproduction and regression test |
| Independent review | `code-review` | Spec fidelity and engineering standards |
| PR preparation | `pr` | Change summary, evidence, risk and blast radius |
| Human-only setup | `wizard` | Safe, documented owner steps |

Use only the relevant skills for each task. Do not run a planning ceremony for a small, unambiguous change.

## 3. Install Cloudflare development guidance

Official repository: https://github.com/cloudflare/skills

For Codex:

```bash
codex plugin marketplace add cloudflare/skills
codex plugin add cloudflare@cloudflare
```

The Cloudflare plugin provides platform-specific skills and a Cloudflare MCP integration. Review the permissions it requests; do not grant broad account access merely to obtain documentation guidance. For a skills-only setup in another supported agent, use the installation instructions in the official repository.

Use Cloudflare guidance when working on:
- Pages and Pages Functions already used by this project;
- D1 schemas, migrations, queries and local testing;
- Workers, bindings, secrets and Wrangler;
- Queues and Workflows for durable asynchronous processing;
- Durable Objects or Agents SDK only after an ADR establishes the need;
- WAF, access controls, observability and deployment configuration.

Do not migrate Pages to Workers, add a second database, or introduce a new agent runtime simply because a skill documents it. Preserve the existing stack until evidence supports a change.

## 4. Existing River Ways project skills

These are already present in the operating-platform branch and remain authoritative for project-specific work:

- `.agents/skills/codebase-audit/SKILL.md`
- `.agents/skills/landing-page-design/SKILL.md`
- `.agents/skills/redesign-existing-projects/SKILL.md`
- `.agents/skills/figma-designer/SKILL.md`
- `.agents/skills/website-quality-engineering/SKILL.md`
- `.agents/skills/river-ways-engineering/SKILL.md`

Read the Figma prerequisite skill before any Figma tool use. Do not let upstream generic design guidance override the River Ways master design.

## 5. Quality and verification toolchain

The operating-platform branch already declares:
- Node's built-in test runner for API and agent-system tests;
- Playwright for browser end-to-end tests;
- axe via `@axe-core/playwright`;
- Lighthouse CI;
- Python standard-library tests for project-skill validation;
- GitHub Actions for CI and controlled preview / production workflows.

Before adding another tool, reconcile the existing configuration and tests. Do not install a second browser harness, test runner, queue, workflow engine, or agent framework without an ADR and a demonstrated gap.

Run the actual branch scripts, checking `package.json` first. Current intended checks include:

```bash
npm run check
npm test
npm run test:e2e
python scripts/validate_skills.py .agents/skills
python -m unittest discover -s tests -p "test_*.py"
```

A command is verified only when executed and its result recorded. A missing provider credential is a blocked integration, not a successful test.

## 6. Deliberately not adopted as parallel frameworks

- **obra/superpowers:** useful practices, but its planning/TDD/debugging workflows overlap substantially with Matt Pocock's skills. Do not install both as competing default workflows. Reconsider only for a clearly identified missing capability.
- **GitHub Spec Kit:** overlaps with `to-spec`, `to-tickets`, and `wayfinder`. Keep one primary specification/ticket workflow.
- **Anthropic skills repository:** useful as a reference for authoring and packaging reusable skills; not a second general-purpose engineering process.
- **AI Engineering from Scratch:** learning/reference material, not a production runtime dependency.
- **Vercel-specific agent/backend stack:** do not introduce by default; River Ways currently targets Cloudflare.

## 7. Non-negotiable operating rules

- No direct edits to `main`; work on a named topic branch and use a reviewable PR.
- No production push, merge, deployment, DNS, provider, payment, outreach, or destructive operation without the required explicit approval.
- No credentials in source, logs, task contracts, prompts, or traces.
- No autonomous outbound marketing based only on public contact discovery; verify lawful permission and suppression status.
- No payment marked verified from a screenshot or untrusted assertion.
- No project or website marked complete without acceptance evidence.
- Every implementation report must separate tested, untested, blocked, and not implemented.

## Upstream references

- Matt Pocock Skills: https://github.com/mattpocock/skills
- Cloudflare Skills: https://github.com/cloudflare/skills
- Anthropic Skills: https://github.com/anthropics/skills
- Agent Skills specification: https://agentskills.io/

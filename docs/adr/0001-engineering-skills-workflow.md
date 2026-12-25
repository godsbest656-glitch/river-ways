# ADR 0001: Engineering Skills and Development Workflow

- **Status:** Accepted for the engineering workflow
- **Date:** 2026-12-25
- **Decision owners:** River Ways owner
- **Scope:** Development process and agent guidance only; no application runtime dependency is introduced.

## Context

River Ways has project-specific design and quality skills and a user-first operating specification. The engineering work is large enough to span multiple sessions and agents. Unstructured parallel coding risks requirement drift, duplicated frameworks, architecture erosion, and unsupported completion claims.

The existing application foundation is React + Vite with Cloudflare Pages / Pages Functions / D1. The repository already contains a task-contract validator, policy firewall, trace writer, Node tests, Playwright, axe, Lighthouse CI, and GitHub Actions in the operating-platform branch. Their current execution status must be verified in the exact working environment.

## Decision

Adopt:
1. Matt Pocock's Skills for Real Engineers as the primary requirements-to-implementation workflow.
2. Cloudflare's official skills as the platform-specific technical reference.
3. River Ways' existing project skills and a new River Ways engineering skill as project policy.
4. Existing repository test and CI tooling as the source of verification evidence.

Do not adopt Superpowers or Spec Kit as parallel default process frameworks because their core planning, specification, TDD, and review workflows overlap with the selected primary workflow.

## Consequences

- Large work is specified and divided into dependency-aware vertical slices.
- Implementation uses test-first feedback at meaningful seams.
- Independent review checks both requirement fidelity and engineering quality.
- Cloudflare product guidance is consulted before platform-specific implementation.
- No new npm dependencies or provider integrations are introduced by this decision.
- Installation of upstream plugins in a developer's Codex environment is a separate environment setup step.
- Production deployment and other sensitive external actions remain owner-controlled.

## Revisit when

An actual delivery gap is demonstrated, an upstream skill becomes unmaintained or incompatible, or an architecture decision changes the hosting/runtime foundation.

# River Ways platform HTTP boundary

Status: framework-neutral request adapter implemented on the redesign branch. It is not mounted as a public route.

## Handler

`src/server/platform-handlers.js` exports `createPlatformHandlers({ db, authenticate, allowedOrigins, maxBodyBytes, repository })`.

Supported routes:

- `GET /api/platform/workspaces/:workspaceId/business-profile`
- `PUT /api/platform/workspaces/:workspaceId/business-profile` with `{ "profile": { ... } }`
- `POST /api/platform/workspaces/:workspaceId/evidence` with evidence metadata.

The adapter passes only the verified `principal.userId` returned by the injected authenticator and the workspace ID from the route. Client-supplied actor, organisation, role, workspace and timestamps are not used as authority. The repository still resolves active tenant memberships and enforces permissions.

## Request protections

- Exact configured origins are required for mutations; missing and unapproved origins are rejected.
- JSON content type is required for writes.
- Request bodies are streamed and capped (32 KiB default, configurable up to 1 MiB).
- Invalid UTF-8, malformed JSON and non-object JSON are rejected.
- Responses are JSON with `cache-control: no-store`.
- Unexpected exceptions return a generic 500 response without leaking database details.
- Unsupported methods return 405 with an Allow header.

## Required integration work

- Supply a production-grade `authenticate(request)` implementation that verifies a real session/token. Do not trust request body IDs or unverified headers.
- Configure exact app origins for the isolated preview environment. If cookie sessions are selected, retain strict SameSite cookies and add the identity provider's CSRF strategy; origin checking is an additional control, not a replacement for session security.
- Mount the handler only in the server runtime after authentication and environment configuration are complete.
- Add isolated D1 integration tests, concurrency/version conflict handling, storage-backed rate limits, abuse controls, monitoring, backups and privacy/retention/export/deletion workflows.
- Keep the API disabled until identity, preview D1, secrets, and security review are complete.

This adapter does not authenticate users by itself, provision a database, store uploaded file bytes, fetch URLs, run diagnostics, or permit publishing, outreach, ad spend or other external actions.

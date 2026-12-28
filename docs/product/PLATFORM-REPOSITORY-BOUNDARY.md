# River Ways platform repository boundary

Status: D1-compatible repository module implemented on the redesign branch. No database binding or HTTP route is configured.

## Module

`src/server/platform-repository.js` provides:

- `resolveWorkspaceAccess`: resolves the active workspace, active organisation membership and active workspace membership in one tenant-scoped query.
- `readBusinessProfile`: reads a profile only after access resolution and scopes the query by both workspace and organisation.
- `saveBusinessProfile`: validates the profile, requires write permission, upserts the workspace profile and writes an audit event in one D1 batch.
- `saveEvidenceMetadata`: derives workspace and organisation from server-resolved membership, validates metadata, records it as pending-review/untrusted, and writes an audit event in one D1 batch.

## Security contract

- `userId` must be supplied by a verified server-side session. The repository does not authenticate cookies, JWTs, OAuth callbacks or browser headers.
- The caller must never take `userId`, organisation scope, or trusted timestamps from the request body.
- Workspace resolution requires active organisation and workspace memberships and an active workspace.
- Missing or inactive access returns a generic workspace-not-found response to reduce workspace enumeration.
- The permission helper controls writes; viewers can read but cannot modify the profile or register evidence.
- All SQL values are bound parameters. Workspace-owned reads and writes include the resolved organisation ID.
- Data mutation and its audit event are submitted together through D1 `batch`.
- Evidence is stored as metadata only and remains `pending_review` / `untrusted`.

## Remaining work before HTTP exposure

1. Select and provision isolated preview D1 and configure its binding only in the preview environment.
2. Choose and configure a production-grade identity provider; verify issuer, audience, signature, expiry, nonce/state and session lifecycle.
3. Implement request handlers that authenticate before invoking this repository, enforce CSRF/origin protections where cookie sessions are used, validate content types and request sizes, and return non-leaking errors.
4. Add D1 integration tests against an isolated database, including concurrent updates and audit rollback behavior.
5. Add rate limits, abuse controls, retention/export/deletion policies, monitoring and backups.
6. Complete a security review before storing real customer information.

This module is not a public API, does not create sessions, does not accept browser-provided actor IDs as trusted identity, and does not provision or migrate any database.

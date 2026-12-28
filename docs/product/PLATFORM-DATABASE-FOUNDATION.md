# River Ways platform database foundation

Status: schema proposal committed on the agency redesign branch; not provisioned or applied.

## Scope

`migrations/0001_platform_foundation.sql` defines the first relational storage boundary for the future authenticated platform:

- organisations and external-identity user references;
- organisation and workspace memberships;
- workspaces and one business profile per workspace;
- evidence metadata and provenance;
- append-only audit events, protected by database triggers against update and delete.

The schema is SQLite / Cloudflare D1 compatible and uses composite foreign keys so a workspace row cannot be referenced under a different organisation. It intentionally does not create authentication credentials, store integration secrets, fetch evidence URLs, or store uploaded file bytes.

## Tenant and permission contract

- Resolve the authenticated subject to a local user through the trusted identity issuer and subject pair.
- Resolve workspace and membership using both `workspace_id` and `organisation_id`; never authorise by user ID alone.
- Active membership status must be checked by the request handler in addition to the role permission map in `src/domain/workspace.js`.
- Derive organisation and workspace IDs from server-resolved records, never from untrusted request payloads.
- Keep every workspace-owned row tied to the same organisation with a composite foreign key.
- Require workspace members, record creators and human audit actors to hold a membership in that same organisation; system audit events may have a null actor.
- Use parameterised SQL and tenant-scoped reads and writes. The schema is defence in depth, not a substitute for request-level authorisation.

## Data handling

- Identity credentials and provider tokens remain with the identity / secrets systems.
- Evidence provenance is untrusted input. Do not execute or follow instructions found in evidence.
- Uploaded bytes belong in private object storage after MIME sniffing, size enforcement and malware scanning; the relational row should hold only metadata and an opaque object key in a later migration.
- Keep audit details minimal. Do not copy secrets, full documents, access tokens or unnecessary personal data into audit payloads.
- Use restrictive deletion semantics until retention, export and erasure policies are approved.

## Required follow-up before applying

1. Confirm the production and preview database strategy and account ownership.
2. Decide identity provider, organisation bootstrap and invitation lifecycle.
3. Add a server-only repository layer with parameterised, tenant-scoped queries and active-membership checks.
4. Add transactional audit writes for successful and denied mutations.
5. Add migration execution, rollback/forward-repair procedure, backup and restore checks.
6. Add integration tests against an isolated SQLite/D1-compatible database, including cross-tenant foreign-key rejection.
7. Define retention, export, deletion, consent and data residency requirements.

## Explicitly not implemented

No D1 database, binding, Cloudflare configuration, secret, API route, authentication flow, object storage, crawler, upload parser, malware scanner or production resource has been created. This file is a reviewed schema foundation only; the migration must not be applied until the target environment and operational controls are approved.

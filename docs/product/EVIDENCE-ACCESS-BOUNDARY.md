# Evidence access boundary

`registerEvidenceForWorkspace` is the application-service boundary between an authenticated request handler and the pure evidence metadata constructor.

The HTTP handler is still responsible for authenticating the session and loading the workspace and membership using tenant-scoped database queries. It passes those server-resolved records to this function. The function checks `workspace:write`, ignores the request body's workspace ID and receipt timestamp, derives workspace scope from the resolved workspace, and uses the server-provided receipt time.

This helper is not a substitute for database row-level constraints or a secure session implementation. Do not pass client-supplied workspace or membership objects into it. A production API must:
1. Verify the session server-side.
2. Load membership constrained by both authenticated user ID and organisation/workspace scope.
3. Load workspace under that membership's organisation.
4. Invoke this boundary helper.
5. Persist the resulting record with workspace-scoped queries and append an audit event in the same transaction where supported.

The current repository has no configured authenticated application API or database binding, so this is a tested service boundary rather than a live endpoint.

# Cloudflare Access — River Ways operator boundary

**Status:** Code implemented; Cloudflare configuration and live identity verification are pending owner setup.
**Scope:** Protects only `/api/operator/*`. Public marketing pages and the public enquiry endpoint are not changed.

## Request flow

1. Cloudflare Access authenticates the person against the identity provider configured for the Access application.
2. Access sends a signed `Cf-Access-Jwt-Assertion` header to the Pages Function.
3. The operator middleware validates the RS256 signature against the team's published JWKS, exact issuer, application audience, token expiry/not-before claims and the operator email allowlist.
4. Only then does the request reach an operator handler. The verified email is attached to request-local `context.data.operator`.
5. Missing configuration, missing assertions, invalid signatures and unapproved emails fail closed.

The application does not trust an email header, decode-only JWT, browser-supplied identity, or the Access cookie as proof of authentication.

## Cloudflare setup — owner action required

In Cloudflare Zero Trust:

1. Create a **Self-hosted** Access application for the River Ways hostname and the path `/api/operator/*`.
2. Add an **Allow** policy for the exact operator email address(es). Do not use an everyone/anyone policy.
3. Keep the app path-scoped to `/api/operator/*`; do not put the public website behind this operator-only policy.
4. Copy the application's **Application Audience (AUD) Tag**.
5. In the River Ways Cloudflare Pages project, configure these variables separately for Preview and Production only when each environment is ready:
   - `CF_ACCESS_TEAM_DOMAIN`: `https://<your-team-name>.cloudflareaccess.com`
   - `CF_ACCESS_AUD`: the Access application's AUD tag
   - `OPERATOR_EMAILS`: comma-separated exact email addresses, lowercase preferred
6. Deploy the branch to a non-production Preview environment and test both an unauthenticated request (must return 401/403) and an authenticated allowlisted request (must return 200).
7. Confirm a non-allowlisted authenticated identity is denied before enabling any data-bearing operator routes.

Do not commit real AUD values, operator email lists, API tokens or other environment-specific configuration to Git.

## Implemented endpoints

- `GET /api/operator/health`: returns a minimal authenticated identity response. It is a boundary smoke test, not a business-data API.
- All future handlers under `functions/api/operator/` inherit the middleware.

## Security and operational notes

- JWKS are fetched only from the configured Cloudflare Access team domain and cached in the isolate for five minutes. An unknown key ID triggers one refresh to accommodate key rotation.
- Only RS256 RSA signing keys are accepted.
- Token signature, issuer, audience, expiry, not-before, email claim and allowlist are checked.
- The allowlist is mandatory; an empty list is a configuration error.
- Responses are non-cacheable and do not disclose token validation details.
- No D1 migration is applied. No lead, prospect, campaign, proposal, invoice, payment or client records are exposed.
- Cloudflare dashboard settings, DNS, production routes, secrets, production deployments and production data remain owner-controlled and have not been changed by this code change.

## Verification

Run:

```sh
npm run test:operator-auth
npm run test:agency-foundation
npm run build
```

A passing local/CI test suite verifies code behavior; it does not prove the Cloudflare Access application, Pages variables, identity provider or live deployment has been configured.

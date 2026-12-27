import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { authenticateCloudflareAccess, verifyAccessToken } from "../../functions/lib/cloudflare-access.js";

const encoder = new TextEncoder();
const nowMs = 1_800_000_000_000;
const nowSeconds = Math.floor(nowMs / 1000);
const issuer = "https://riverways-test.cloudflareaccess.com";
const audience = "river-ways-test-audience";
const email = "operator@example.com";

function base64url(bytes) {
  return Buffer.from(bytes).toString("base64url");
}

function encodeJson(value) {
  return base64url(encoder.encode(JSON.stringify(value)));
}

async function createToken(pair, overrides = {}, headerOverrides = {}) {
  const header = { alg: "RS256", typ: "JWT", kid: "test-key", ...headerOverrides };
  const claims = {
    iss: issuer,
    aud: [audience],
    sub: "operator-subject",
    email,
    exp: nowSeconds + 300,
    iat: nowSeconds,
    ...overrides,
  };
  const encodedHeader = encodeJson(header);
  const encodedClaims = encodeJson(claims);
  const signingInput = `${encodedHeader}.${encodedClaims}`;
  const signature = await webcrypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    pair.privateKey,
    encoder.encode(signingInput)
  );
  return `${signingInput}.${base64url(signature)}`;
}

async function setup() {
  const pair = await webcrypto.subtle.generateKey({
    name: "RSASSA-PKCS1-v1_5",
    modulusLength: 2048,
    publicExponent: new Uint8Array([1, 0, 1]),
    hash: "SHA-256",
  }, true, ["sign", "verify"]);
  const jwk = await webcrypto.subtle.exportKey("jwk", pair.publicKey);
  Object.assign(jwk, { kid: "test-key", use: "sig", alg: "RS256" });
  const config = { issuer, audience, allowedEmails: [email] };
  return { pair, jwk, config };
}

test("accepts a valid, signed Access assertion for an allowlisted operator", async () => {
  const { pair, jwk, config } = await setup();
  const token = await createToken(pair);
  const identity = await verifyAccessToken(token, config, { keys: [jwk], nowMs, cryptoImpl: webcrypto });
  assert.deepEqual(identity, { email });
});

test("rejects an assertion signed by an untrusted key", async () => {
  const { pair, config } = await setup();
  const token = await createToken(pair);
  await assert.rejects(() => verifyAccessToken(token, config, { keys: [], nowMs, cryptoImpl: webcrypto }));
});

test("rejects incorrect issuer, audience, expiry and non-allowlisted identity", async (t) => {
  const { pair, jwk, config } = await setup();
  for (const [label, claims] of [
    ["issuer", { iss: "https://attacker.cloudflareaccess.com" }],
    ["audience", { aud: ["another-app"] }],
    ["expiry", { exp: nowSeconds - 120 }],
    ["email allowlist", { email: "other@example.com" }],
  ]) {
    await t.test(label, async () => {
      const token = await createToken(pair, claims);
      await assert.rejects(() => verifyAccessToken(token, config, { keys: [jwk], nowMs, cryptoImpl: webcrypto }));
    });
  }
});

test("fails closed when auth configuration or the Access assertion is missing", async () => {
  const missingConfig = await authenticateCloudflareAccess(new Request("https://example.com/api/operator/health"), {});
  assert.equal(missingConfig.ok, false);
  assert.equal(missingConfig.response.status, 503);

  const missingToken = await authenticateCloudflareAccess(
    new Request("https://example.com/api/operator/health"),
    {
      CF_ACCESS_TEAM_DOMAIN: "https://riverways-test.cloudflareaccess.com",
      CF_ACCESS_AUD: audience,
      OPERATOR_EMAILS: email,
    }
  );
  assert.equal(missingToken.ok, false);
  assert.equal(missingToken.response.status, 401);
});

test("validates the assertion against the configured team's live JWKS endpoint", async () => {
  const { pair, jwk } = await setup();
  const token = await createToken(pair);
  let requestedUrl = "";
  const result = await authenticateCloudflareAccess(
    new Request("https://example.com/api/operator/health", {
      headers: { "cf-access-jwt-assertion": token },
    }),
    {
      CF_ACCESS_TEAM_DOMAIN: issuer,
      CF_ACCESS_AUD: audience,
      OPERATOR_EMAILS: email,
    },
    {
      nowMs,
      cryptoImpl: webcrypto,
      fetchImpl: async (url) => {
        requestedUrl = String(url);
        return new Response(JSON.stringify({ keys: [jwk] }), {
          headers: { "content-type": "application/json" },
        });
      },
    }
  );
  assert.equal(result.ok, true);
  assert.deepEqual(result.identity, { email });
  assert.equal(requestedUrl, `${issuer}/cdn-cgi/access/certs`);
});

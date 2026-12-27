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


test("rejects future not-before and issue-time claims and missing expiry", async (t) => {
  const { pair, jwk, config } = await setup();
  for (const [label, claims] of [
    ["future not-before", { nbf: nowSeconds + 120 }],
    ["future issue-time", { iat: nowSeconds + 120 }],
    ["missing expiry", { exp: undefined }],
  ]) {
    await t.test(label, async () => {
      const token = await createToken(pair, claims);
      await assert.rejects(() => verifyAccessToken(token, config, { keys: [jwk], nowMs, cryptoImpl: webcrypto }));
    });
  }
});

test("rejects unsupported algorithms, malformed compact tokens and non-signing JWKs", async (t) => {
  const { pair, jwk, config } = await setup();
  await t.test("unsupported algorithm", async () => {
    const token = await createToken(pair, {}, { alg: "HS256" });
    await assert.rejects(() => verifyAccessToken(token, config, { keys: [jwk], nowMs, cryptoImpl: webcrypto }));
  });
  await t.test("malformed compact token", async () => {
    await assert.rejects(() => verifyAccessToken("not-a-jwt", config, { keys: [jwk], nowMs, cryptoImpl: webcrypto }));
  });
  await t.test("encryption-only key", async () => {
    const token = await createToken(pair);
    await assert.rejects(() => verifyAccessToken(token, config, {
      keys: [{ ...jwk, use: "enc" }], nowMs, cryptoImpl: webcrypto,
    }));
  });
});

test("rejects unsafe Access team-domain configuration before fetching keys", async () => {
  let fetchCalled = false;
  const result = await authenticateCloudflareAccess(
    new Request("https://example.com/api/operator/health", {
      headers: { "cf-access-jwt-assertion": "header.payload.signature" },
    }),
    {
      CF_ACCESS_TEAM_DOMAIN: "https://attacker.example/cloudflareaccess.com",
      CF_ACCESS_AUD: audience,
      OPERATOR_EMAILS: email,
    },
    { fetchImpl: async () => { fetchCalled = true; return new Response("{}"); } }
  );
  assert.equal(result.ok, false);
  assert.equal(result.response.status, 503);
  assert.equal(fetchCalled, false);
});


test("rejects weak or incorrectly purposed RSA signing keys", async (t) => {
  const { pair, jwk, config } = await setup();
  const token = await createToken(pair);
  const cases = [
    ["key not permitted for verification", { ...jwk, key_ops: ["encrypt"] }],
    ["weak RSA modulus", { ...jwk, n: base64url(new Uint8Array(128).fill(255)) }],
    ["non-standard public exponent", { ...jwk, e: base64url(new Uint8Array([3])) }],
  ];
  for (const [label, key] of cases) {
    await t.test(label, async () => {
      await assert.rejects(() => verifyAccessToken(token, config, { keys: [key], nowMs, cryptoImpl: webcrypto }));
    });
  }
});

test("rejects critical or unencoded JWT header extensions", async (t) => {
  const { pair, jwk, config } = await setup();
  for (const [label, header] of [
    ["critical extension", { crit: ["custom"] }],
    ["unencoded payload", { b64: false }],
  ]) {
    await t.test(label, async () => {
      const token = await createToken(pair, {}, header);
      await assert.rejects(() => verifyAccessToken(token, config, { keys: [jwk], nowMs, cryptoImpl: webcrypto }));
    });
  }
});


test("refreshes the team's JWKS once when a token presents a rotated key id", async () => {
  const oldKeys = await setup();
  const rotatedKeys = await setup();
  const rotatedJwk = { ...rotatedKeys.jwk, kid: "rotated-key" };
  const token = await createToken(rotatedKeys.pair, { iss: teamDomain }, { kid: "rotated-key" });
  const teamDomain = "https://rotation-test.cloudflareaccess.com";
  let fetchCount = 0;

  const result = await authenticateCloudflareAccess(
    new Request("https://example.com/api/operator/health", {
      headers: { "cf-access-jwt-assertion": token },
    }),
    {
      CF_ACCESS_TEAM_DOMAIN: teamDomain,
      CF_ACCESS_AUD: audience,
      OPERATOR_EMAILS: email,
    },
    {
      nowMs: nowMs + 10_000,
      cryptoImpl: webcrypto,
      fetchImpl: async () => {
        fetchCount += 1;
        return new Response(JSON.stringify({
          keys: fetchCount === 1 ? [oldKeys.jwk] : [rotatedJwk],
        }), { headers: { "content-type": "application/json" } });
      },
    }
  );

  assert.equal(result.ok, true);
  assert.deepEqual(result.identity, { email });
  assert.equal(fetchCount, 2);
});

test("fails closed when the configured team's JWKS endpoint is unavailable or malformed", async (t) => {
  for (const [label, response] of [
    ["unavailable endpoint", new Response("unavailable", { status: 503 })],
    ["malformed key set", new Response(JSON.stringify({ keys: [] }), {
      headers: { "content-type": "application/json" },
    })],
  ]) {
    await t.test(label, async () => {
      const { pair } = await setup();
      const token = await createToken(pair);
      const teamDomain = `https://jwks-${label.replace(/[^a-z]+/gi, "-").toLowerCase()}.cloudflareaccess.com`;
      const result = await authenticateCloudflareAccess(
        new Request("https://example.com/api/operator/health", {
          headers: { "cf-access-jwt-assertion": token },
        }),
        {
          CF_ACCESS_TEAM_DOMAIN: teamDomain,
          CF_ACCESS_AUD: audience,
          OPERATOR_EMAILS: email,
        },
        {
          nowMs: nowMs + 20_000,
          cryptoImpl: webcrypto,
          fetchImpl: async () => response,
        }
      );
      assert.equal(result.ok, false);
      assert.equal(result.response.status, 403);
      assert.equal(result.response.headers.get("cache-control"), "no-store");
    });
  }
});

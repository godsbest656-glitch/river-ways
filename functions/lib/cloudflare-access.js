const CLOCK_SKEW_SECONDS = 60;
const JWKS_CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_TOKEN_LENGTH = 16_384;

let jwksCache = null;

function jsonError(status, code) {
  return new Response(JSON.stringify({ ok: false, error: code }), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

function decodeBase64Url(value) {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error("Invalid base64url");
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function decodeJsonPart(value) {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(value)));
}

function normalizeTeamDomain(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      (url.pathname !== "/" && url.pathname !== "") ||
      !url.hostname.endsWith(".cloudflareaccess.com") ||
      url.port
    ) return null;
    return url.origin;
  } catch {
    return null;
  }
}

function parseAllowedEmails(value) {
  if (typeof value !== "string") return [];
  return [...new Set(value.split(",").map((email) => email.trim().toLowerCase()).filter(Boolean))];
}

async function loadJwks(teamDomain, fetchImpl, nowMs, forceRefresh = false) {
  if (
    !forceRefresh &&
    jwksCache &&
    jwksCache.domain === teamDomain &&
    nowMs - jwksCache.fetchedAt < JWKS_CACHE_TTL_MS
  ) return jwksCache.keys;

  const response = await fetchImpl(`${teamDomain}/cdn-cgi/access/certs`, {
    headers: { accept: "application/json" },
  });
  if (!response.ok) throw new Error("Access signing keys unavailable");
  const document = await response.json();
  if (!document || !Array.isArray(document.keys) || document.keys.length === 0) {
    throw new Error("Access signing keys malformed");
  }
  jwksCache = { domain: teamDomain, keys: document.keys, fetchedAt: nowMs };
  return document.keys;
}

export async function verifyAccessToken(token, config, options = {}) {
  const cryptoImpl = options.cryptoImpl ?? globalThis.crypto;
  const nowSeconds = Math.floor((options.nowMs ?? Date.now()) / 1000);
  const keys = options.keys ?? [];

  if (typeof token !== "string" || token.length > MAX_TOKEN_LENGTH) {
    throw new Error("Invalid token");
  }
  const parts = token.split(".");
  if (parts.length !== 3 || parts.some((part) => !part)) throw new Error("Invalid token");

  const header = decodeJsonPart(parts[0]);
  const claims = decodeJsonPart(parts[1]);
  if (
    !header || header.alg !== "RS256" || typeof header.kid !== "string" ||
    header.crit !== undefined || header.b64 === false
  ) {
    throw new Error("Unsupported token");
  }

  const jwk = keys.find((key) => {
    if (
      !key || key.kid !== header.kid || key.kty !== "RSA" ||
      (key.use !== undefined && key.use !== "sig") ||
      (key.alg !== undefined && key.alg !== "RS256") ||
      (key.key_ops !== undefined && (!Array.isArray(key.key_ops) || !key.key_ops.includes("verify"))) ||
      typeof key.n !== "string" || typeof key.e !== "string"
    ) return false;

    try {
      const modulus = decodeBase64Url(key.n);
      const firstByte = modulus[0] ?? 0;
      const leadingBits = firstByte === 0 ? 0 : 32 - Math.clz32(firstByte);
      const modulusBits = (modulus.length - 1) * 8 + leadingBits;
      const exponent = decodeBase64Url(key.e);
      return modulusBits >= 2048 &&
        exponent.length === 3 && exponent[0] === 1 && exponent[1] === 0 && exponent[2] === 1;
    } catch {
      return false;
    }
  });
  if (!jwk) throw new Error("Signing key not found");

  const signatureValid = await cryptoImpl.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    await cryptoImpl.subtle.importKey(
      "jwk",
      jwk,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"]
    ),
    decodeBase64Url(parts[2]),
    new TextEncoder().encode(`${parts[0]}.${parts[1]}`)
  );
  if (!signatureValid) throw new Error("Invalid signature");

  if (claims.iss !== config.issuer) throw new Error("Invalid issuer");
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audiences.includes(config.audience)) throw new Error("Invalid audience");
  if (!Number.isFinite(claims.exp) || claims.exp <= nowSeconds - CLOCK_SKEW_SECONDS) {
    throw new Error("Expired token");
  }
  if (claims.nbf !== undefined && (!Number.isFinite(claims.nbf) || claims.nbf > nowSeconds + CLOCK_SKEW_SECONDS)) {
    throw new Error("Token not active");
  }
  if (claims.iat !== undefined && (!Number.isFinite(claims.iat) || claims.iat > nowSeconds + CLOCK_SKEW_SECONDS)) {
    throw new Error("Invalid issue time");
  }
  if (typeof claims.email !== "string" || !claims.email.trim()) {
    throw new Error("User identity missing");
  }

  const allowedEmails = config.allowedEmails ?? [];
  const email = claims.email.trim().toLowerCase();
  if (!allowedEmails.includes(email)) throw new Error("Operator not allowed");

  return { email };
}

export async function authenticateCloudflareAccess(request, env, options = {}) {
  const teamDomain = normalizeTeamDomain(env?.CF_ACCESS_TEAM_DOMAIN);
  const audience = typeof env?.CF_ACCESS_AUD === "string" ? env.CF_ACCESS_AUD.trim() : "";
  const allowedEmails = parseAllowedEmails(env?.OPERATOR_EMAILS);

  if (!teamDomain || !audience || allowedEmails.length === 0) {
    return { ok: false, response: jsonError(503, "operator_auth_not_configured") };
  }

  const token = request.headers.get("cf-access-jwt-assertion");
  if (!token) return { ok: false, response: jsonError(401, "authentication_required") };

  const nowMs = options.nowMs ?? Date.now();
  const fetchImpl = options.fetchImpl ?? fetch;
  try {
    let keys = await loadJwks(teamDomain, fetchImpl, nowMs);
    const tokenKid = decodeJsonPart(token.split(".")[0]).kid;
    if (!keys.some((key) => key?.kid === tokenKid)) {
      keys = await loadJwks(teamDomain, fetchImpl, nowMs, true);
    }
    const identity = await verifyAccessToken(token, {
      issuer: teamDomain,
      audience,
      allowedEmails,
    }, { keys, nowMs, cryptoImpl: options.cryptoImpl });
    return { ok: true, identity };
  } catch {
    return { ok: false, response: jsonError(403, "invalid_or_unauthorized_access_token") };
  }
}

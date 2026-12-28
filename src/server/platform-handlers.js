import * as defaultRepository from "./platform-repository.js";

const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const ROUTE = /^\/api\/platform\/workspaces\/([^/]+)\/(business-profile|evidence)$/;

function response(status, payload) {
  return new Response(JSON.stringify(payload), { status, headers: JSON_HEADERS });
}

function apiError(status, code, message) {
  const error = new Error(message);
  error.status = status;
  error.code = code;
  return error;
}

function validateConfiguration({ authenticate, allowedOrigins, maxBodyBytes }) {
  if (typeof authenticate !== "function") throw new TypeError("A trusted session authenticator is required.");
  if (!Array.isArray(allowedOrigins) || allowedOrigins.length === 0 ||
      allowedOrigins.some((origin) => typeof origin !== "string" || !/^https?:\/\/[^/]+$/.test(origin))) {
    throw new TypeError("Configure one or more exact allowed application origins.");
  }
  if (!Number.isSafeInteger(maxBodyBytes) || maxBodyBytes < 1 || maxBodyBytes > 1_048_576) {
    throw new TypeError("maxBodyBytes must be between 1 byte and 1 MiB.");
  }
}

async function readJsonBody(request, maxBodyBytes) {
  const contentType = request.headers.get("content-type") || "";
  if (!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(contentType.trim())) {
    throw apiError(415, "UNSUPPORTED_MEDIA_TYPE", "Send a JSON request body.");
  }
  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null && (!/^\d+$/.test(declaredLength) || Number(declaredLength) > maxBodyBytes)) {
    throw apiError(413, "PAYLOAD_TOO_LARGE", "The request body is too large.");
  }
  if (!request.body) throw apiError(400, "INVALID_JSON", "A JSON request body is required.");

  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBodyBytes) {
        await reader.cancel();
        throw apiError(413, "PAYLOAD_TOO_LARGE", "The request body is too large.");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  let decoded;
  try {
    decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    const value = JSON.parse(decoded);
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new Error("Expected a JSON object.");
    }
    return value;
  } catch {
    throw apiError(400, "INVALID_JSON", "The request body must be a valid JSON object.");
  }
}

function safeError(error) {
  const known = new Set([
    "UNAUTHENTICATED", "WORKSPACE_NOT_FOUND", "WORKSPACE_FORBIDDEN",
    "INVALID_BUSINESS_PROFILE", "INVALID_EVIDENCE"
  ]);
  if (known.has(error?.code)) {
    return response(error.status || (error.code === "UNAUTHENTICATED" ? 401 : 400), {
      error: { code: error.code, message: error.message }
    });
  }
  if (error?.status === 413 || error?.status === 415 || error?.status === 400) {
    return response(error.status, { error: { code: error.code || "BAD_REQUEST", message: error.message } });
  }
  return response(500, { error: { code: "INTERNAL_ERROR", message: "The request could not be completed." } });
}

/**
 * Framework-neutral request adapter. authenticate(request) must validate the
 * session/token and return { userId }; that value is the only actor identity
 * passed to the repository. Never implement authenticate using request JSON
 * or an unverified browser header.
 */
export function createPlatformHandlers({
  db,
  authenticate,
  allowedOrigins,
  maxBodyBytes = 32 * 1024,
  repository = defaultRepository
}) {
  validateConfiguration({ authenticate, allowedOrigins, maxBodyBytes });

  return async function handlePlatformRequest(request) {
    if (!(request instanceof Request)) return response(400, { error: { code: "INVALID_REQUEST", message: "A valid request is required." } });
    const url = new URL(request.url);
    const match = ROUTE.exec(url.pathname);
    if (!match) return response(404, { error: { code: "NOT_FOUND", message: "Route not found." } });

    const [, encodedWorkspaceId, resource] = match;
    let workspaceId;
    try {
      workspaceId = decodeURIComponent(encodedWorkspaceId);
    } catch {
      return response(404, { error: { code: "NOT_FOUND", message: "Route not found." } });
    }
    if (!workspaceId || workspaceId.length > 100 || workspaceId.includes("/")) {
      return response(404, { error: { code: "NOT_FOUND", message: "Route not found." } });
    }

    const isProfile = resource === "business-profile";
    const allowedMethods = isProfile ? ["GET", "PUT"] : ["POST"];
    if (!allowedMethods.includes(request.method)) {
      return new Response(null, { status: 405, headers: { ...JSON_HEADERS, allow: allowedMethods.join(", ") } });
    }

    if (request.method !== "GET") {
      const origin = request.headers.get("origin");
      if (!origin || !allowedOrigins.includes(origin)) {
        return response(403, { error: { code: "ORIGIN_DENIED", message: "Request origin is not allowed." } });
      }
    }

    let principal;
    try {
      principal = await authenticate(request);
    } catch {
      return response(401, { error: { code: "UNAUTHENTICATED", message: "Sign-in is required." } });
    }
    if (!principal || typeof principal.userId !== "string" || !principal.userId.trim()) {
      return response(401, { error: { code: "UNAUTHENTICATED", message: "Sign-in is required." } });
    }

    try {
      if (request.method === "GET") {
        const profile = await repository.readBusinessProfile({ db, userId: principal.userId, workspaceId });
        return response(200, { data: profile });
      }
      const body = await readJsonBody(request, maxBodyBytes);
      if (isProfile) {
        const profile = await repository.saveBusinessProfile({
          db, userId: principal.userId, workspaceId, profile: body.profile
        });
        return response(200, { data: profile });
      }
      const evidence = await repository.saveEvidenceMetadata({
        db, userId: principal.userId, workspaceId, input: body
      });
      return response(201, { data: evidence });
    } catch (error) {
      return safeError(error);
    }
  };
}

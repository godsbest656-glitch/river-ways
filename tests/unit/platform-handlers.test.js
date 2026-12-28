import test from "node:test";
import assert from "node:assert/strict";
import { createPlatformHandlers } from "../../src/server/platform-handlers.js";

const ORIGIN = "https://app.riverwayse.com";
function makeHarness(overrides = {}) {
  const calls = [];
  const repository = {
    async readBusinessProfile(args) { calls.push(["read", args]); return { businessName: "Northstar" }; },
    async saveBusinessProfile(args) { calls.push(["save-profile", args]); return { businessName: args.profile.businessName }; },
    async saveEvidenceMetadata(args) { calls.push(["save-evidence", args]); return { id: "evidence-1", status: "pending_review" }; }
  };
  const handler = createPlatformHandlers({
    db: { binding: true },
    authenticate: async () => ({ userId: "verified-user" }),
    allowedOrigins: [ORIGIN],
    repository,
    ...overrides
  });
  return { handler, calls };
}
function request(path, { method = "GET", body, headers = {} } = {}) {
  return new Request(`https://api.riverwayse.com${path}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { "content-type": "application/json", origin: ORIGIN }),
      ...headers
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}

test("reads a profile using only the authenticated principal and route workspace", async () => {
  const { handler, calls } = makeHarness();
  const result = await handler(request("/api/platform/workspaces/ws-1/business-profile"));
  assert.equal(result.status, 200);
  assert.deepEqual(calls[0][1], { db: { binding: true }, userId: "verified-user", workspaceId: "ws-1" });
});

test("profile writes ignore client-supplied actor and tenant identifiers", async () => {
  const { handler, calls } = makeHarness();
  const result = await handler(request("/api/platform/workspaces/ws-1/business-profile", {
    method: "PUT",
    body: { profile: { businessName: "Northstar" }, userId: "attacker", organisationId: "other-org", role: "owner" }
  }));
  assert.equal(result.status, 200);
  assert.equal(calls[0][1].userId, "verified-user");
  assert.equal(calls[0][1].workspaceId, "ws-1");
  assert.deepEqual(calls[0][1].profile, { businessName: "Northstar" });
});

test("evidence registration derives actor and workspace from trusted context", async () => {
  const { handler, calls } = makeHarness();
  const result = await handler(request("/api/platform/workspaces/ws-2/evidence", {
    method: "POST",
    body: { sourceType: "manual_note", excerpt: "Notes", userId: "forged", workspaceId: "forged-ws" }
  }));
  assert.equal(result.status, 201);
  assert.equal(calls[0][1].userId, "verified-user");
  assert.equal(calls[0][1].workspaceId, "ws-2");
  assert.equal(calls[0][1].input.workspaceId, "forged-ws");
});

test("rejects missing or unapproved mutation origins before authentication", async () => {
  let authCalls = 0;
  const { handler } = makeHarness({ authenticate: async () => { authCalls++; return { userId: "verified-user" }; } });
  const noOrigin = await handler(new Request("https://api.riverwayse.com/api/platform/workspaces/ws-1/evidence", {
    method: "POST", headers: { "content-type": "application/json" }, body: "{}"
  }));
  assert.equal(noOrigin.status, 403);
  assert.equal(authCalls, 0);
});

test("rejects unsupported content type and malformed JSON", async () => {
  const { handler } = makeHarness();
  const wrongType = await handler(new Request("https://api.riverwayse.com/api/platform/workspaces/ws-1/evidence", {
    method: "POST", headers: { origin: ORIGIN, "content-type": "text/plain" }, body: "hello"
  }));
  assert.equal(wrongType.status, 415);
  const malformed = await handler(new Request("https://api.riverwayse.com/api/platform/workspaces/ws-1/evidence", {
    method: "POST", headers: { origin: ORIGIN, "content-type": "application/json" }, body: "{"
  }));
  assert.equal(malformed.status, 400);
});

test("enforces body size even when Content-Length is absent", async () => {
  const { handler } = makeHarness({ maxBodyBytes: 12 });
  const result = await handler(request("/api/platform/workspaces/ws-1/evidence", {
    method: "POST", body: { sourceType: "manual_note", excerpt: "too long" }
  }));
  assert.equal(result.status, 413);
});

test("returns generic authentication and server errors", async () => {
  const unauthenticated = makeHarness({ authenticate: async () => null });
  const authResult = await unauthenticated.handler(request("/api/platform/workspaces/ws-1/business-profile"));
  assert.equal(authResult.status, 401);
  assert.equal((await authResult.json()).error.code, "UNAUTHENTICATED");

  const broken = makeHarness({ repository: { async readBusinessProfile() { throw new Error("SQL secret detail"); } } });
  const errorResult = await broken.handler(request("/api/platform/workspaces/ws-1/business-profile"));
  assert.equal(errorResult.status, 500);
  assert.doesNotMatch(await errorResult.text(), /SQL secret detail/);
});

test("rejects unknown routes and methods", async () => {
  const { handler } = makeHarness();
  assert.equal((await handler(request("/api/platform/nope"))).status, 404);
  const method = await handler(request("/api/platform/workspaces/ws-1/business-profile", { method: "POST" }));
  assert.equal(method.status, 405);
});

test("requires explicit identity and exact origin configuration", () => {
  assert.throws(() => createPlatformHandlers({ db: {}, allowedOrigins: [ORIGIN] }), /authenticator/);
  assert.throws(() => createPlatformHandlers({
    db: {}, authenticate: async () => ({ userId: "u" }), allowedOrigins: ["*"]
  }), /exact allowed/);
});

test("maps invalid evidence metadata to a validation response", async () => {
  const { handler } = makeHarness({
    repository: {
      async saveEvidenceMetadata() {
        const error = new Error("capturedAt must be a UTC ISO 8601 timestamp.");
        error.code = "INVALID_EVIDENCE";
        error.status = 422;
        throw error;
      }
    }
  });
  const result = await handler(request("/api/platform/workspaces/ws-1/evidence", {
    method: "POST",
    body: { sourceType: "manual_note", title: "Notes", excerpt: "Details", capturedAt: "bad" }
  }));
  assert.equal(result.status, 422);
  assert.equal((await result.json()).error.code, "INVALID_EVIDENCE");
});

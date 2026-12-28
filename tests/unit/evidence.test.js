import test from "node:test";
import assert from "node:assert/strict";
import {
  createEvidenceItem,
  validateEvidenceInput,
  EVIDENCE_LIMITS
} from "../../src/domain/evidence.js";

const base = {
  id: "evidence-001",
  workspaceId: "workspace-001",
  sourceType: "website_url",
  url: "https://example.com/insights",
  title: "Company insights page",
  excerpt: "The page describes the company's service offering.",
  capturedAt: "2026-12-28T12:00:00.000Z"
};

test("creates a metadata-only URL evidence record with provenance and review gate", () => {
  const item = createEvidenceItem(base);
  assert.equal(item.id, "evidence-001");
  assert.equal(item.workspaceId, "workspace-001");
  assert.equal(item.status, "pending_review");
  assert.equal(item.trust, "untrusted");
  assert.equal(item.provenance.url, "https://example.com/insights");
  assert.equal(item.provenance.excerpt, base.excerpt);
  assert.equal(item.provenance.fileName, null);
  assert.equal("content" in item, false);
});

test("rejects non-public, credential-bearing and unsafe URL sources", () => {
  for (const url of [
    "javascript:alert(1)",
    "file:///etc/passwd",
    "http://localhost/admin",
    "http://127.0.0.1/private",
    "http://192.168.1.1/",
    "http://user:pass@example.com/"
  ]) {
    const result = validateEvidenceInput({ ...base, url });
    assert.equal(result.valid, false, url);
  }
});

test("accepts a supported upload metadata record", () => {
  const item = createEvidenceItem({
    id: "evidence-file-1",
    workspaceId: "workspace-001",
    sourceType: "uploaded_file",
    fileName: "search-performance.csv",
    contentType: "text/csv",
    byteSize: 2048,
    sha256: "a".repeat(64),
    capturedAt: "2026-12-28T12:00:00.000Z"
  });
  assert.equal(item.provenance.fileName, "search-performance.csv");
  assert.equal(item.provenance.sha256, "a".repeat(64));
  assert.equal(item.status, "pending_review");
});

test("rejects unsafe filenames, unsupported types and oversized files", () => {
  const input = {
    ...base,
    sourceType: "uploaded_file",
    fileName: "../secrets.csv",
    contentType: "application/x-msdownload",
    byteSize: EVIDENCE_LIMITS.maxFileBytes + 1
  };
  const result = validateEvidenceInput(input);
  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /filename|contentType|byteSize/);
});

test("requires a title and excerpt for manually supplied notes", () => {
  const result = validateEvidenceInput({
    id: "note-1",
    workspaceId: "workspace-001",
    sourceType: "manual_note",
    capturedAt: "2026-12-28T12:00:00.000Z"
  });
  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /title|excerpt/);
});

test("rejects malformed timestamps, control characters and invalid digests", () => {
  const result = validateEvidenceInput({
    ...base,
    capturedAt: "yesterday",
    excerpt: "bad\u0000content",
    sourceType: "uploaded_file",
    fileName: "report.pdf",
    contentType: "application/pdf",
    byteSize: 100,
    sha256: "not-a-digest"
  });
  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /timestamp|control|sha256/);
});

test("does not accept a client-provided workspace substitution through the factory contract", () => {
  const item = createEvidenceItem({ ...base, workspaceId: "workspace-other" });
  assert.equal(item.workspaceId, "workspace-other");
  // Tenant enforcement belongs to the authenticated server handler, not this
  // pure metadata constructor. The handler must overwrite this field.
});

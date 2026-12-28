/**
 * Evidence intake contracts.
 *
 * This module validates metadata supplied by an authenticated server-side
 * intake handler. It does not fetch URLs, inspect file bytes, store content or
 * establish that a source is truthful. All source content remains untrusted
 * until separately inspected and reviewed.
 */

const SOURCE_TYPES = new Set([
  "website_url",
  "uploaded_file",
  "manual_note",
  "analytics_export"
]);
const FILE_TYPES = new Set([
  "application/pdf",
  "text/plain",
  "text/csv",
  "application/json",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
]);
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_TEXT_LENGTH = 4000;

function isTimestamp(value) {
  return typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value) &&
    !Number.isNaN(Date.parse(value));
}

function validateExternalUrl(value) {
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) return false;
    if (!url.hostname || url.username || url.password) return false;
    const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
    if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) return false;
    if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(host)) return false;
    if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return false;
    if (host === "::1" || host.startsWith("fc") || host.startsWith("fd") || host.startsWith("fe80:")) return false;
    return true;
  } catch {
    return false;
  }
}

export function validateEvidenceInput(input) {
  const errors = [];
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { valid: false, errors: ["Evidence input must be an object."] };
  }

  for (const field of ["id", "workspaceId"]) {
    if (typeof input[field] !== "string" || !input[field].trim() || input[field].trim().length > 100) {
      errors.push(`${field} is required and must be 100 characters or fewer.`);
    }
  }

  if (!SOURCE_TYPES.has(input.sourceType)) {
    errors.push("sourceType must be website_url, uploaded_file, manual_note or analytics_export.");
  }
  if (!isTimestamp(input.capturedAt)) {
    errors.push("capturedAt must be a UTC ISO 8601 timestamp.");
  }
  if (input.title !== undefined && (typeof input.title !== "string" || !input.title.trim() || input.title.length > 180)) {
    errors.push("title must be non-empty text of 180 characters or fewer.");
  }
  if (input.excerpt !== undefined && (typeof input.excerpt !== "string" || input.excerpt.length > MAX_TEXT_LENGTH)) {
    errors.push(`excerpt must be text of ${MAX_TEXT_LENGTH} characters or fewer.`);
  }
  if (input.excerpt && /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(input.excerpt)) {
    errors.push("excerpt contains unsupported control characters.");
  }

  if (input.sourceType === "website_url") {
    if (typeof input.url !== "string" || !validateExternalUrl(input.url)) {
      errors.push("website URL must be a public HTTP or HTTPS URL without credentials.");
    }
  }

  if (input.sourceType === "uploaded_file" || input.sourceType === "analytics_export") {
    if (typeof input.fileName !== "string" || !input.fileName.trim() || input.fileName.length > 180 ||
        /[\\/\u0000-\u001F]/.test(input.fileName) || input.fileName === "." || input.fileName === "..") {
      errors.push("fileName must be a safe filename of 180 characters or fewer.");
    }
    if (!FILE_TYPES.has(input.contentType)) {
      errors.push("contentType is not an allowed evidence file type.");
    }
    if (!Number.isSafeInteger(input.byteSize) || input.byteSize < 1 || input.byteSize > MAX_FILE_BYTES) {
      errors.push(`byteSize must be between 1 byte and ${MAX_FILE_BYTES} bytes.`);
    }
    if (input.sha256 !== undefined && (typeof input.sha256 !== "string" || !/^[a-f0-9]{64}$/i.test(input.sha256))) {
      errors.push("sha256 must be a 64-character hexadecimal digest.");
    }
  }

  if (input.sourceType === "manual_note" && (typeof input.title !== "string" || !input.title.trim())) {
    errors.push("A title is required for a manual note.");
  }
  if (input.sourceType === "manual_note" && (typeof input.excerpt !== "string" || !input.excerpt.trim())) {
    errors.push("A note excerpt is required for a manual note.");
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Creates a metadata-only intake record. Caller must derive workspaceId from
 * the authenticated, authorised request context, never trust a client value.
 */
export function createEvidenceItem(input) {
  const validation = validateEvidenceInput(input);
  if (!validation.valid) {
    throw new TypeError(validation.errors.join(" "));
  }

  const item = {
    id: input.id.trim(),
    workspaceId: input.workspaceId.trim(),
    sourceType: input.sourceType,
    title: input.title?.trim() || null,
    capturedAt: input.capturedAt,
    receivedAt: input.receivedAt || null,
    status: "pending_review",
    trust: "untrusted",
    provenance: {
      url: input.sourceType === "website_url" ? new URL(input.url).toString() : null,
      fileName: input.fileName || null,
      contentType: input.contentType || null,
      byteSize: input.byteSize ?? null,
      sha256: input.sha256?.toLowerCase() || null,
      excerpt: input.excerpt?.trim() || null
    }
  };

  if (item.receivedAt !== null && !isTimestamp(item.receivedAt)) {
    throw new TypeError("receivedAt must be a UTC ISO 8601 timestamp.");
  }
  return item;
}

export const EVIDENCE_LIMITS = Object.freeze({
  maxFileBytes: MAX_FILE_BYTES,
  maxExcerptLength: MAX_TEXT_LENGTH,
  allowedFileTypes: Object.freeze([...FILE_TYPES])
});

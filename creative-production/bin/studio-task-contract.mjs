const STUDIO_OPERATIONS = Object.freeze({
  image: ['generate', 'edit', 'upscale', 'remove-background', 'compose', 'export'],
  video: ['generate', 'edit', 'caption', 'transcode', 'render', 'export'],
  design: ['compose', 'edit', 'resize', 'export'],
  motion: ['animate', 'render', 'export'],
  audio: ['generate', 'edit', 'transcribe', 'mix', 'export'],
  web: ['generate', 'edit', 'build', 'test'],
  campaign: ['plan', 'assemble', 'adapt', 'publish'],
});
const ACTOR_TYPES = new Set(['user', 'agent', 'system']);
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonEmpty = value => typeof value === 'string' && value.trim().length > 0;

export const STUDIO_TASK_SCHEMA_VERSION = '1.0';
export const SUPPORTED_STUDIOS = Object.freeze(Object.keys(STUDIO_OPERATIONS));

export function createStudioTaskEnvelope({
  job, studio, operation, inputs = {}, actor,
  requestedAt = new Date().toISOString(),
  idempotencyKey = job?.id,
}) {
  if (!isRecord(job)) throw new Error('A persisted Studio job is required');
  if (!nonEmpty(job.id) || !nonEmpty(job.client_id) || !nonEmpty(job.project_id)) {
    throw new Error('Studio job must include id, client_id and project_id');
  }
  if (!isRecord(actor) || !ACTOR_TYPES.has(actor.type) || !nonEmpty(actor.id)) {
    throw new Error('A typed actor with a non-empty id is required');
  }
  const envelope = {
    schemaVersion: STUDIO_TASK_SCHEMA_VERSION,
    taskId: job.id,
    queueJobType: nonEmpty(job.job_type) ? job.job_type : 'unspecified',
    clientId: job.client_id,
    projectId: job.project_id,
    studio,
    operation,
    idempotencyKey,
    requestedAt,
    actor: { type: actor.type, id: actor.id },
    inputs,
    state: 'queued',
  };
  const validation = validateStudioTaskEnvelope(envelope);
  if (!validation.valid) throw new Error('Invalid Studio task: ' + validation.errors.join('; '));
  return envelope;
}

export function validateStudioTaskEnvelope(envelope) {
  const errors = [];
  if (!isRecord(envelope)) return { valid: false, errors: ['task envelope must be an object'] };
  if (envelope.schemaVersion !== STUDIO_TASK_SCHEMA_VERSION) errors.push('schemaVersion must equal 1.0');
  for (const field of ['taskId', 'clientId', 'projectId', 'idempotencyKey']) {
    if (!nonEmpty(envelope[field])) errors.push(field + ' must be a non-empty string');
  }
  if (!Object.hasOwn(STUDIO_OPERATIONS, envelope.studio)) {
    errors.push('studio must be one of: ' + SUPPORTED_STUDIOS.join(', '));
  } else if (!STUDIO_OPERATIONS[envelope.studio].includes(envelope.operation)) {
    errors.push('operation is not supported by studio ' + envelope.studio);
  }
  if (!nonEmpty(envelope.requestedAt) || Number.isNaN(Date.parse(envelope.requestedAt))) {
    errors.push('requestedAt must be a valid ISO-compatible timestamp');
  }
  if (!isRecord(envelope.actor) || !ACTOR_TYPES.has(envelope.actor.type) || !nonEmpty(envelope.actor.id)) {
    errors.push('actor must contain a supported type and non-empty id');
  }
  if (!isRecord(envelope.inputs)) errors.push('inputs must be an object');
  if (envelope.state !== 'queued') errors.push('new task envelopes must start in queued state');
  return { valid: errors.length === 0, errors };
}

/**
 * Trusted policy flags must come from adapter configuration and persisted
 * approval records, never from browser-submitted task input.
 */
export function evaluateStudioTaskGates({
  brief, usesModel = false, usesClientAssets = false,
  requiresBriefApproval = true, operation, approvals = {},
} = {}) {
  const errors = [];
  if (!isRecord(brief)) errors.push('a saved project brief is required');
  if (requiresBriefApproval) {
    if (brief?.approval?.status !== 'approved') errors.push('the saved brief must be approved');
    if (!nonEmpty(brief?.approval?.approvedBy) || !nonEmpty(brief?.approval?.approvedAt)) {
      errors.push('brief approval must include approver and timestamp');
    }
  }
  if (usesModel && brief?.rights?.modelLicenseReviewed !== true) errors.push('model licence review is required');
  if (usesClientAssets && brief?.rights?.clientAssetsApprovedForGeneration !== true) {
    errors.push('explicit client asset generation permission is required');
  }
  if (operation === 'publish' && approvals.publicationApproved !== true) {
    errors.push('publication approval for this exact output version is required');
  }
  if (operation === 'deliver' && approvals.deliveryApproved !== true) {
    errors.push('delivery approval for this exact output version is required');
  }
  return { allowed: errors.length === 0, errors };
}

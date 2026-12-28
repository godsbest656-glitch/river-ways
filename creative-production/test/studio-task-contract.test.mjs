import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createStudioTaskEnvelope, evaluateStudioTaskGates,
  SUPPORTED_STUDIOS, validateStudioTaskEnvelope,
} from '../bin/studio-task-contract.mjs';

const job = { id: 'job-123', job_type: 'image', client_id: 'client-123', project_id: 'project-123' };
const actor = { type: 'user', id: 'staff-123' };

test('exposes the seven platform studios', () => {
  assert.deepEqual(SUPPORTED_STUDIOS, ['image', 'video', 'design', 'motion', 'audio', 'web', 'campaign']);
});

test('creates a provider-neutral task envelope from a persisted queue job', () => {
  const task = createStudioTaskEnvelope({
    job, studio: 'image', operation: 'generate',
    inputs: { prompt: 'A product still life', aspectRatio: '4:5' },
    actor, requestedAt: '2026-12-28T12:00:00.000Z',
  });
  assert.equal(task.schemaVersion, '1.0');
  assert.equal(task.taskId, job.id);
  assert.equal(task.clientId, job.client_id);
  assert.equal(task.projectId, job.project_id);
  assert.equal(task.idempotencyKey, job.id);
  assert.equal(task.state, 'queued');
  assert.equal(validateStudioTaskEnvelope(task).valid, true);
});

test('rejects queue jobs without complete tenant and project identity', () => {
  assert.throws(() => createStudioTaskEnvelope({
    job: { id: 'job-123', client_id: 'client-123' },
    studio: 'video', operation: 'edit', actor,
  }), /client_id and project_id/);
});

test('rejects unsupported studio operations and malformed envelopes', () => {
  const task = createStudioTaskEnvelope({ job, studio: 'video', operation: 'edit', actor });
  assert.equal(validateStudioTaskEnvelope({ ...task, operation: 'publish' }).valid, false);
  assert.equal(validateStudioTaskEnvelope({ ...task, requestedAt: 'not-a-date' }).valid, false);
  assert.equal(validateStudioTaskEnvelope({ ...task, clientId: '' }).valid, false);
});

test('requires explicit brief approval and model/asset rights before AI production', () => {
  const brief = {
    approval: { status: 'approved', approvedBy: 'staff-123', approvedAt: '2026-12-28T12:00:00.000Z' },
    rights: { modelLicenseReviewed: true, clientAssetsApprovedForGeneration: true },
  };
  assert.deepEqual(
    evaluateStudioTaskGates({ brief, usesModel: true, usesClientAssets: true, operation: 'generate' }),
    { allowed: true, errors: [] },
  );
  const denied = evaluateStudioTaskGates({
    brief: { ...brief, rights: { modelLicenseReviewed: false, clientAssetsApprovedForGeneration: false } },
    usesModel: true, usesClientAssets: true, operation: 'generate',
  });
  assert.equal(denied.allowed, false);
  assert.equal(denied.errors.length, 2);
});

test('keeps publication and delivery behind separate exact-version approvals', () => {
  const brief = {
    approval: { status: 'approved', approvedBy: 'staff-123', approvedAt: '2026-12-28T12:00:00.000Z' },
    rights: {},
  };
  assert.equal(evaluateStudioTaskGates({ brief, operation: 'publish' }).allowed, false);
  assert.equal(evaluateStudioTaskGates({
    brief, operation: 'publish', approvals: { publicationApproved: true },
  }).allowed, true);
  assert.equal(evaluateStudioTaskGates({ brief, operation: 'deliver' }).allowed, false);
  assert.equal(evaluateStudioTaskGates({
    brief, operation: 'deliver', approvals: { deliveryApproved: true },
  }).allowed, true);
});

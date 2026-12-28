import test from 'node:test';
import assert from 'node:assert/strict';
import { createAdapterRegistry, ADAPTER_LIFECYCLE_METHODS } from '../bin/adapter-registry.mjs';

function adapter() {
  return Object.fromEntries(ADAPTER_LIFECYCLE_METHODS.map(method => [method, async () => ({ ok: true })]));
}
const comfyDescriptor = {
  id: 'comfyui-local',
  status: 'disabled',
  studios: ['image', 'video'],
  operations: { image: ['generate', 'edit'], video: ['generate'] },
  locality: 'loopback-only',
  adapter: adapter(),
};

test('registers valid adapters and exposes declared capabilities', () => {
  const registry = createAdapterRegistry([comfyDescriptor]);
  assert.equal(registry.list({ studio: 'image' }).length, 1);
  assert.equal(registry.list({ studio: 'image', includeDisabled: false }).length, 0);
  assert.deepEqual(registry.list()[0].operations.image, ['generate', 'edit']);
});

test('rejects incomplete lifecycle implementations and duplicate IDs', () => {
  assert.throws(() => createAdapterRegistry([{
    ...comfyDescriptor, adapter: { validate() {} },
  }]), /missing lifecycle method/);
  const registry = createAdapterRegistry([comfyDescriptor]);
  assert.throws(() => registry.register(comfyDescriptor), /already registered/);
});

test('disabled adapters cannot be resolved for execution', () => {
  const registry = createAdapterRegistry([comfyDescriptor]);
  assert.throws(() => registry.resolve({
    id: 'comfyui-local', studio: 'image', operation: 'generate',
  }), /Adapter is disabled/);
});

test('enabled adapters must match studio and operation capability declarations', () => {
  const registry = createAdapterRegistry([{
    ...comfyDescriptor, status: 'enabled',
  }]);
  assert.equal(typeof registry.resolve({
    id: 'comfyui-local', studio: 'image', operation: 'generate',
  }).submit, 'function');
  assert.throws(() => registry.resolve({
    id: 'comfyui-local', studio: 'audio', operation: 'generate',
  }), /does not support studio/);
  assert.throws(() => registry.resolve({
    id: 'comfyui-local', studio: 'image', operation: 'upscale',
  }), /does not support operation/);
});

import { SUPPORTED_STUDIOS } from './studio-task-contract.mjs';

const LIFECYCLE_METHODS = Object.freeze([
  'validate', 'estimate', 'submit', 'poll', 'cancel', 'collect', 'health',
]);
const nonEmpty = value => typeof value === 'string' && value.trim().length > 0;
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function validateDescriptor(descriptor) {
  const errors = [];
  if (!isRecord(descriptor)) return ['adapter descriptor must be an object'];
  if (!nonEmpty(descriptor.id)) errors.push('adapter id is required');
  if (!['enabled', 'disabled'].includes(descriptor.status)) errors.push('adapter status must be enabled or disabled');
  if (!Array.isArray(descriptor.studios) || descriptor.studios.length === 0) {
    errors.push('adapter must declare at least one studio');
  } else if (descriptor.studios.some(studio => !SUPPORTED_STUDIOS.includes(studio))) {
    errors.push('adapter declares an unsupported studio');
  }
  if (!isRecord(descriptor.operations) || Object.keys(descriptor.operations).length === 0) {
    errors.push('adapter must declare supported operations by studio');
  } else {
    for (const [studio, operations] of Object.entries(descriptor.operations)) {
      if (!descriptor.studios?.includes(studio) || !Array.isArray(operations) || operations.length === 0) {
        errors.push('adapter operations must match a declared studio and be a non-empty array');
      }
    }
  }
  if (!isRecord(descriptor.adapter)) errors.push('adapter lifecycle implementation is required');
  else {
    for (const method of LIFECYCLE_METHODS) {
      if (typeof descriptor.adapter[method] !== 'function') errors.push('adapter is missing lifecycle method: ' + method);
    }
  }
  return errors;
}

export function createAdapterRegistry(initialAdapters = []) {
  const adapters = new Map();

  function register(descriptor) {
    const errors = validateDescriptor(descriptor);
    if (errors.length) throw new Error('Invalid adapter: ' + errors.join('; '));
    if (adapters.has(descriptor.id)) throw new Error('Adapter already registered: ' + descriptor.id);
    const safeDescriptor = Object.freeze({
      ...descriptor,
      studios: Object.freeze([...descriptor.studios]),
      operations: Object.freeze(Object.fromEntries(
        Object.entries(descriptor.operations).map(([studio, operations]) => [studio, Object.freeze([...operations])]),
      )),
    });
    adapters.set(safeDescriptor.id, safeDescriptor);
    return safeDescriptor;
  }

  function list({ studio, includeDisabled = true } = {}) {
    return [...adapters.values()].filter(item =>
      (!studio || item.studios.includes(studio)) &&
      (includeDisabled || item.status === 'enabled')
    );
  }

  function resolve({ id, studio, operation } = {}) {
    const descriptor = adapters.get(id);
    if (!descriptor) throw new Error('Unknown adapter: ' + String(id));
    if (descriptor.status !== 'enabled') throw new Error('Adapter is disabled: ' + id);
    if (!descriptor.studios.includes(studio)) throw new Error('Adapter does not support studio: ' + studio);
    if (!descriptor.operations[studio]?.includes(operation)) {
      throw new Error('Adapter does not support operation: ' + studio + '/' + operation);
    }
    return descriptor.adapter;
  }

  for (const descriptor of initialAdapters) register(descriptor);
  return Object.freeze({ register, list, resolve });
}

export const ADAPTER_LIFECYCLE_METHODS = LIFECYCLE_METHODS;

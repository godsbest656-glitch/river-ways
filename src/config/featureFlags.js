export const featureFlags = Object.freeze({
  // The nine dimensions are a historical working draft, not canonically approved.
  // Keep the public stack off until the owner approves the labels and ordering.
  deosStack: import.meta.env.VITE_FEATURE_DEOS_STACK === 'true'
});

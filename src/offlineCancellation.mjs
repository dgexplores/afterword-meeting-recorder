export function throwIfAborted(signal) {
  if (!signal?.aborted) return;
  const error = new Error('Processing was stopped. Your recording is still saved.');
  error.name = 'AbortError';
  throw error;
}

export function throwIfAborted(signal) {
  if (!signal?.aborted) return;
  const error = new Error('Processing was stopped. Your recording is still saved.');
  error.name = 'AbortError';
  throw error;
}

export async function runCleanupSteps(steps) {
  const failures = [];
  for (const step of steps) {
    try {
      await step();
    } catch (error) {
      failures.push(error);
    }
  }
  return failures;
}

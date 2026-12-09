import assert from 'node:assert/strict';
import test from 'node:test';
import { runCleanupSteps, throwIfAborted } from './offlineCancellation.mjs';

test('offline cancellation checkpoints allow work while the signal is active', () => {
  const controller = new AbortController();
  assert.doesNotThrow(() => throwIfAborted(controller.signal));
});

test('an aborted signal stops before the following processing stage', () => {
  const controller = new AbortController();
  let followingStageStarted = false;
  controller.abort('user');

  try {
    throwIfAborted(controller.signal);
    followingStageStarted = true;
  } catch (error) {
    assert.equal(error.name, 'AbortError');
    assert.match(error.message, /recording is still saved/);
  }

  assert.equal(followingStageStarted, false);
});

test('cleanup continues through native teardown failures after cancellation', async () => {
  const controller = new AbortController();
  const completed = [];
  controller.abort('user');

  await assert.rejects(async () => {
    try {
      throwIfAborted(controller.signal);
    } finally {
      const failures = await runCleanupSteps([
        async () => { completed.push('diarizer'); throw new Error('native teardown failed'); },
        () => { completed.push('recognizer'); },
        () => { completed.push('decrypted audio'); },
        () => { completed.push('temporary wave files'); },
      ]);
      assert.equal(failures.length, 1);
    }
  }, error => error.name === 'AbortError');

  assert.deepEqual(completed, ['diarizer', 'recognizer', 'decrypted audio', 'temporary wave files']);
});

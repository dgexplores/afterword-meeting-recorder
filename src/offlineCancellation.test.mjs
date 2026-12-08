import assert from 'node:assert/strict';
import test from 'node:test';
import { throwIfAborted } from './offlineCancellation.mjs';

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

import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { preparePlaybackLease } from './playbackLease.mjs';

function deferred() {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

test('keeps a prepared file until playback closes and pauses before release', async () => {
  const events = [];
  const close = preparePlaybackLease({
    prepare: async () => ({ file: { uri: 'cache:/audio' }, release: () => events.push('release') }),
    onReady: uri => events.push(uri), onError: () => events.push('error'),
    onSettled: () => events.push('settled'), pause: () => events.push('pause'),
  });
  await setImmediate();
  assert.deepEqual(events, ['cache:/audio', 'settled']);
  close();
  close();
  assert.deepEqual(events, ['cache:/audio', 'settled', 'pause', 'release']);
});

test('releases a file prepared after the screen closes without updating the screen', async () => {
  const work = deferred();
  const events = [];
  const close = preparePlaybackLease({
    prepare: () => work.promise,
    onReady: () => events.push('ready'), onError: () => events.push('error'),
    onSettled: () => events.push('settled'), pause: () => events.push('pause'),
  });
  close();
  work.resolve({ file: { uri: 'cache:/late' }, release: () => events.push('release') });
  await setImmediate();
  assert.deepEqual(events, ['pause', 'release']);
});

test('reports preparation errors and still releases if native pause fails', async () => {
  const errors = [];
  const closeFailed = preparePlaybackLease({
    prepare: async () => { throw new Error('Cannot decrypt'); },
    onReady: () => assert.fail('unexpected file'), onError: error => errors.push(error.message),
    onSettled: () => errors.push('settled'), pause: () => {},
  });
  await setImmediate();
  closeFailed();
  assert.deepEqual(errors, ['Cannot decrypt', 'settled']);
  let released = false;
  const closeReady = preparePlaybackLease({
    prepare: async () => ({ file: { uri: 'cache:/audio' }, release: () => { released = true; } }),
    onReady: () => {}, onError: () => assert.fail('unexpected error'), onSettled: () => {},
    pause: () => { throw new Error('Player released'); },
  });
  await setImmediate();
  closeReady();
  assert.equal(released, true);
});

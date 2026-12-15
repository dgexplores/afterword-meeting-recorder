import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { File, getFile, putFile, reset } from '../test/fixtures/audioNative.mjs';

const fixture = new URL('../test/fixtures/audioNative.mjs', import.meta.url).href;
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (['expo-crypto', 'expo-file-system', 'expo-secure-store'].includes(specifier) &&
        context.parentURL?.endsWith('/secureAudio.ts')) {
      return { url: fixture, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});
const { encryptAudioFile } = await import('./secureAudio.ts');
hooks.deregister();

test('reuses a verified encrypted copy only when its plaintext matches', async () => {
  reset();
  const original = new File('memory:/original');
  const encrypted = new File('memory:/encrypted');
  const audio = Buffer.alloc(300_000, 42);
  putFile(original.uri, audio);
  await encryptAudioFile(original, encrypted);
  await encryptAudioFile(original, encrypted);
  assert.deepEqual(getFile(original.uri), audio);
  putFile(original.uri, Buffer.alloc(audio.length, 43));
  await assert.rejects(encryptAudioFile(original, encrypted), /copies differ/);
  assert.equal(getFile(original.uri)[0], 43);
  assert.ok(encrypted.exists);
});

test('rejects corrupted ciphertext before reusing it', async () => {
  reset();
  const original = new File('memory:/original');
  const encrypted = new File('memory:/encrypted');
  putFile(original.uri, Buffer.alloc(300_000, 42));
  await encryptAudioFile(original, encrypted);
  getFile(encrypted.uri)[100] ^= 1;
  await assert.rejects(encryptAudioFile(original, encrypted));
  assert.ok(original.exists);
  assert.ok(encrypted.exists);
});

test('retains independently encrypted files with the same ID for review', async () => {
  reset();
  const original = new File('memory:/original');
  const first = new File('memory:/first');
  const second = new File('memory:/second');
  putFile(original.uri, Buffer.alloc(300_000, 42));
  await encryptAudioFile(original, first);
  await encryptAudioFile(original, second);
  await assert.rejects(encryptAudioFile(first, second), /copies differ/);
  assert.ok(first.exists);
  assert.ok(second.exists);
});


test('accepts an identical authenticated encrypted duplicate', async () => {
  reset();
  const original = new File('memory:/original');
  const first = new File('memory:/first');
  const copy = new File('memory:/copy');
  putFile(original.uri, Buffer.alloc(300_000, 42));
  await encryptAudioFile(original, first);
  putFile(copy.uri, getFile(first.uri));
  await encryptAudioFile(copy, first);
  assert.deepEqual(getFile(copy.uri), getFile(first.uri));
});

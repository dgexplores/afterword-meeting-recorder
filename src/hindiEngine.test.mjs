import assert from 'node:assert/strict';
import test from 'node:test';
import { selectHindiEngine } from './hindiEngine.mjs';

test('selects the supported Hindi engine for each mobile platform', () => {
  assert.equal(selectHindiEngine('android', true), 'cactus');
  assert.equal(selectHindiEngine('ios', false), 'moonshine');
});
test('does not silently use the inaccurate Hindi fallback on unsupported hardware', () => {
  assert.throws(() => selectHindiEngine('android', false), /recording is still saved/);
  assert.throws(() => selectHindiEngine('web', false), /Hindi processing is unavailable/);
});

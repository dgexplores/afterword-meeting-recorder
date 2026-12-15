import assert from 'node:assert/strict';
import test from 'node:test';
import { unalignedWindows } from './transcriptWindows.mjs';

test('preserves only nonempty unaligned windows in a partly aligned transcript', () => {
  const windows = [
    { start: 0, end: 14, text: 'Aligned speech', aligned: true },
    { start: 12, end: 26, text: '  Missing timestamps  ', aligned: false },
    { start: 24, end: 38, text: '   ', aligned: false },
    { start: 36, end: 50, text: 'More aligned speech', aligned: true },
    { start: 48, end: 62, text: 'नमस्ते दुनिया', aligned: false },
  ];
  assert.deepEqual(unalignedWindows(windows), [
    { index: 1, start: 12, end: 26, text: 'Missing timestamps' },
    { index: 4, start: 48, end: 62, text: 'नमस्ते दुनिया' },
  ]);
});
test('rejects invalid time ranges and clamps negative starts', () => {
  assert.deepEqual(unalignedWindows([
    { start: NaN, end: 2, text: 'invalid', aligned: false },
    { start: 3, end: 2, text: 'invalid', aligned: false },
    { start: -1, end: 2, text: 'valid', aligned: false },
  ]), [{ index: 2, start: 0, end: 2, text: 'valid' }]);
});

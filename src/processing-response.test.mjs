import assert from 'node:assert/strict';
import test from 'node:test';
import { assertProcessorResult, readBoundedJson } from './processing-response.mjs';

function validResult() {
  return {
    turns: [{
      id: '1', start: 2, end: 6, speaker: '1', text: 'We agreed to ship Friday.',
      words: [{ text: 'We', start: 2.1 }, { text: 'agreed', start: 2.4 }],
      unclearWords: [{ from: 0, to: 2 }],
    }],
    summary: { topic: 'Release plan', highlights: [{ kind: 'decision', text: 'Ship Friday.', turnIds: ['1'] }] },
  };
}

test('accepts a bounded JSON response with valid transcript timing and source links', async () => {
  const response = new Response(JSON.stringify(validResult()), {
    headers: { 'content-type': 'application/json' },
  });
  const parsed = await readBoundedJson(response);
  assertProcessorResult(parsed, 10);
});

test('rejects declared oversized processor bodies without consuming them', async () => {
  const response = new Response('{"turns":[]}', {
    headers: { 'content-length': '5000001', 'content-type': 'application/json' },
  });
  await assert.rejects(readBoundedJson(response), /too large/);
});

test('rejects oversized streamed bodies when Content-Length is absent', async () => {
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(5_000_001));
      controller.close();
    },
  });
  await assert.rejects(readBoundedJson(new Response(stream)), /too large/);
});

test('rejects malformed JSON and missing response bodies', async () => {
  await assert.rejects(readBoundedJson(new Response('{')), /invalid JSON/);
  await assert.rejects(readBoundedJson(new Response(null)), /empty response/);
});

test('rejects invalid transcript IDs, bounds, timestamps, word alignment, and review ranges', () => {
  const invalidCases = [
    value => { value.turns.push({ ...value.turns[0] }); },
    value => { value.turns[0].text = ''; },
    value => { value.turns[0].start = -1; },
    value => { value.turns[0].end = 16; },
    value => { value.turns[0].words[1].start = 1; },
    value => { value.turns[0].unclearWords[0].to = value.turns[0].text.length + 1; },
    value => { value.turns[0].reviewReason = 'unrecognized'; },
    value => { value.turns[0].id = 'x'.repeat(129); },
  ];
  for (const mutate of invalidCases) {
    const value = validResult();
    mutate(value);
    assert.throws(() => assertProcessorResult(value, 10), /invalid transcript turns/);
  }
});

test('rejects unbounded results and highlights that do not point to real transcript turns', () => {
  assert.throws(() => assertProcessorResult(validResult(), Number.NaN), /incomplete or oversized/);
  const tooManyTurns = { turns: Array.from({ length: 10_001 }, (_, index) => ({
    id: String(index), start: 0, end: 0, speaker: '1', text: '',
  })), summary: { topic: '', highlights: [] } };
  assert.throws(() => assertProcessorResult(tooManyTurns, 10), /incomplete or oversized/);

  const badLink = validResult();
  badLink.summary.highlights[0].turnIds = ['missing'];
  assert.throws(() => assertProcessorResult(badLink, 10), /invalid summary links/);

  const emptyText = validResult();
  emptyText.summary.highlights[0].text = '';
  assert.throws(() => assertProcessorResult(emptyText, 10), /invalid summary links/);
});

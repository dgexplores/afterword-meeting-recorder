import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { makeServer } from './index.mjs';
import { summarize } from './summary.mjs';

const token = 'synthetic-test-token-not-for-use';
const frames = [
  { id: '1', start: 0, end: 9, speaker: '1', text: 'Today we discuss onboarding. We agreed to launch Thursday.' },
  { id: '2', start: 12, end: 17, speaker: '2', text: "I'll finish the setup checklist by Wednesday." },
  { id: '3', start: 24, end: 29, speaker: '1', text: 'Office hours will cover the onboarding pilot.' },
];

test('notes include each speaker and retain evidence for explicit decisions and actions', () => {
  const notes = summarize(frames);
  assert.match(notes.topic, /onboarding/);
  assert.deepEqual(new Set(notes.highlights.map(item =>
    frames.find(turn => turn.id === item.turnIds[0]).speaker)), new Set(['1', '2']));
  assert(notes.highlights.some(item => item.kind === 'decision' && item.turnIds[0] === '1'));
  assert(notes.highlights.some(item => item.kind === 'action' && item.turnIds[0] === '2'));
  assert.deepEqual(summarize([]), { topic: '', highlights: [] });
  assert.equal(summarize([{ ...frames[1], text: 'Will you finish this?' }]).highlights.some(item => item.kind === 'action'), false);
});

test('minute brief keeps important source-linked messages selective; chat keeps the full record', () => {
  const meeting = [
    { id: 'a', start: 8, end: 16, speaker: '1', text: 'We agreed to launch the trial. Jamie will send the invite by Tuesday. One risk is the data import.' },
    { id: 'b', start: 64, end: 72, speaker: '2', text: 'How will we know if the pilot worked? I disagree with cutting the support window.' },
    { id: 'c', start: 126, end: 132, speaker: '1', text: 'The handoff is still unclear.' },
    { id: 'd', start: 30, end: 36, speaker: '1', text: 'The room has four chairs near the window.' },
  ];
  const notes = summarize(meeting);
  assert(notes.highlights.some(item => item.kind === 'decision' && item.turnIds[0] === 'a'));
  assert(notes.highlights.some(item => item.kind === 'action' && item.text.includes('Tuesday')));
  assert(notes.highlights.some(item => item.kind === 'risk' && item.turnIds[0] === 'a'));
  assert(notes.highlights.some(item => item.kind === 'question' && item.turnIds[0] === 'b'));
  assert(notes.highlights.some(item => item.kind === 'disagreement' && item.turnIds[0] === 'b'));
  const sourceIds = new Set(notes.highlights.flatMap(item => item.turnIds));
  assert(sourceIds.has('a') && sourceIds.has('b') && sourceIds.has('c'));
  assert(!sourceIds.has('d'), 'an incidental detail should not be promoted into the short Brief');
});

test('short brief recognizes common Hinglish decision and action cues and Hindi questions', () => {
  const notes = summarize([
    { id: 'h1', start: 4, end: 9, speaker: '1', text: 'Humne decide kiya ki pilot Monday se start hoga.' },
    { id: 'h2', start: 18, end: 22, speaker: '2', text: 'Main notes kal tak bhej dunga.' },
    { id: 'h3', start: 40, end: 46, speaker: '1', text: 'क्या हम Hindi demo शुक्रवार को कर सकते हैं?' },
    { id: 'h4', start: 52, end: 58, speaker: '2', text: 'मुझे नहीं लगता कि यह समय पर्याप्त है।' },
  ]);
  assert(notes.highlights.some(item => item.kind === 'decision' && item.turnIds[0] === 'h1'));
  assert(notes.highlights.some(item => item.kind === 'action' && item.turnIds[0] === 'h2'));
  assert(notes.highlights.some(item => item.kind === 'question' && item.turnIds[0] === 'h3'));
  assert(notes.highlights.some(item => item.kind === 'disagreement' && item.turnIds[0] === 'h4'));
});

test('processing endpoint authenticates, validates uploads, limits concurrency and returns linked notes', async t => {
  let complete;
  let started;
  let receivedLanguage;
  const start = new Promise(resolve => { started = resolve; });
  const server = makeServer({ token, processor: (_audio, _signal, language) => new Promise(resolve => {
    complete = resolve; receivedLanguage = language; started();
  }) });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => { server.closeAllConnections(); server.close(); });
  const base = 'http://127.0.0.1:' + server.address().port;
  const headers = { Authorization: 'Bearer ' + token, 'Content-Type': 'audio/mp4', 'X-Afterword-Language': 'hi' };
  const audio = await readFile(new URL('../assets/sample.m4a', import.meta.url));
  assert.equal((await fetch(base + '/health')).status, 200);
  assert.equal((await fetch(base + '/process', { method: 'POST', body: audio })).status, 401);
  assert.equal((await fetch(base + '/process', { method: 'POST', headers, body: 'invalid' })).status, 400);
  const submitted = fetch(base + '/process', { method: 'POST', headers, body: audio });
  await start;
  assert.equal((await fetch(base + '/process', { method: 'POST', headers, body: audio })).status, 429);
  complete({ turns: frames });
  const result = await submitted;
  assert.equal(result.status, 200);
  assert.equal(receivedLanguage, 'hi');
  const payload = await result.json();
  assert.deepEqual(payload.turns, frames);
  assert.ok(payload.summary.highlights.every(item => item.turnIds.every(id => frames.some(turn => turn.id === id))));
});

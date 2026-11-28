import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { makeServer } from './index.mjs';

const token = randomBytes(32).toString('hex');
const server = makeServer({ token }).listen(0, '127.0.0.1');
await once(server, 'listening');
try {
  const audio = await readFile(new URL('../assets/sample.m4a', import.meta.url));
  const response = await fetch('http://127.0.0.1:' + server.address().port + '/process', {
    method: 'POST', body: audio,
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'audio/mp4' },
  });
  const { turns, summary, error } = await response.json();
  assert.equal(response.status, 200, error);
  assert(turns.length >= 5);
  assert(turns.every((turn, index) => index === 0 || turn.start >= turns[index - 1].start));
  const maya = turns.find(turn => /work[ ]?space admins/i.test(turn.text));
  const jordan = turns.find(turn => /main risk/i.test(turn.text));
  assert(maya && jordan && maya.speaker !== jordan.speaker);
  assert(turns.some(turn => turn.start > 60));
  for (const kind of ['point', 'decision', 'action']) {
    assert(summary.highlights.some(item => item.kind === kind && item.turnIds.every(id => turns.some(turn => turn.id === id))), kind);
  }
  console.log('Local M4A upload, voice separation, chronological timestamps and linked summary verified.');
} finally {
  server.close();
}

import assert from 'node:assert/strict';
import test from 'node:test';
import { createTeamHandoff } from './handoff.mjs';

test('team handoff exports source-linked decisions and action status without recording or transcript', () => {
  const meeting = {
    id: 'private-id', title: 'Planning', createdAt: Date.UTC(2026, 1, 3), duration: 50,
    filename: 'secret-recording.m4a.enc', speakerNames: { '1': 'Alex' }, completed: [], references: [],
    participants: ['Alex', 'Sam'],
    turns: [
      { id: 't1', start: 12, end: 18, speaker: '1', text: 'We agreed to launch Friday.' },
      { id: 't2', start: 27, end: 33, speaker: '2', text: 'I will send the checklist Thursday.' },
      { id: 't3', start: 36, end: 41, speaker: '2', text: 'An unrelated transcript sentence.' },
    ],
    summary: { topic: 'Launch plan', highlights: [
      { kind: 'decision', text: 'Launch Friday', turnIds: ['t1'] },
      { kind: 'action', text: 'Send checklist Thursday', turnIds: ['t2'] },
      { kind: 'risk', text: 'Excluded risk', turnIds: ['t3'] },
    ] },
    actionOwners: { '[\["t2"],"Send checklist Thursday"]': 'Sam' },
  };
  const output = createTeamHandoff(meeting, 'en-US');
  assert.match(output, /DECISION · 00:12 · Said by Alex/);
  assert.match(output, /FOLLOW-UP · 00:27 · Said by Speaker 2/);
  assert.match(output, /Owner: Sam · Status: Open/);
  assert.match(output, /Launch Friday/);
  assert.doesNotMatch(output, /An unrelated transcript sentence|secret-recording|private-id|participants/);
  assert.match(output, /not audio or the full transcript/);
});

test('team handoff reflects completed actions and leaves unknown ownership explicit', () => {
  const item = { kind: 'action', text: 'Review draft', turnIds: ['x'] };
  const meeting = {
    id: 'x', title: 'Review', createdAt: 0, duration: 1, speakerNames: {}, completed: [JSON.stringify([item.turnIds, item.text])], references: [],
    turns: [{ id: 'x', start: 60, end: 62, speaker: 'unknown', text: 'Review draft.' }], summary: { topic: '', highlights: [item] },
  };
  const output = createTeamHandoff(meeting, 'en-US');
  assert.match(output, /Owner: Unassigned · Status: Done/);
  assert.match(output, /Said by Speaker unknown/);
});

import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === './model' && context.parentURL?.endsWith('/meetingSearch.ts')) {
      return nextResolve('./model.ts', context);
    }
    return nextResolve(specifier, context);
  },
});
const { buildMeetingSearchIndex, searchMeetings } = await import('./meetingSearch.ts');
hooks.deregister();

const meeting = (id, title, extra = {}) => ({
  id, title, createdAt: 1000, duration: 60, speakerNames: { '1': 'Asha' },
  completed: [], references: [], participants: ['Asha'],
  turns: [{ id: 't1', start: 4, end: 9, speaker: '1', text: 'हम बजट शुक्रवार को देखेंगे।' }],
  ...extra,
});

test('search finds Hindi text and opens its source turn', () => {
  const index = buildMeetingSearchIndex([meeting('a', 'Planning')]);
  const result = searchMeetings(index, 'बजट शुक्रवार');
  assert.equal(result[0].turnId, 't1');
  assert.match(result[0].excerpt, /बजट/);
});

test('search combines title and people, ranks title matches, and retains samples', () => {
  const index = buildMeetingSearchIndex([
    meeting('a', 'Planning'), meeting('b', 'Budget Planning', { sample: true, participants: ['Sam'] }),
  ]);
  assert.equal(searchMeetings(index, 'budget')[0].meeting.id, 'b');
  assert.equal(searchMeetings(index, 'planning sam')[0].meeting.sample, true);
  assert.deepEqual(searchMeetings(index, 'missing'), []);
  assert.deepEqual(searchMeetings(index, '  !!! '), []);
});

test('summary matches link to their source and long excerpts include the match', () => {
  const index = buildMeetingSearchIndex([meeting('a', 'Planning', {
    summary: { topic: 'Planning', highlights: [{ kind: 'risk', text: 'Delivery risk', turnIds: ['t1'] }] },
    turns: [{ id: 't2', speaker: '1', text: 'Opening '.repeat(35) + 'migration deadline', start: 0, end: 10 }],
  })]);
  assert.equal(searchMeetings(index, 'delivery risk')[0].turnId, 't1');
  assert.match(searchMeetings(index, 'migration')[0].excerpt, /migration/);
});

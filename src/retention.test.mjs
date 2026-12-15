import assert from 'node:assert/strict';
import test from 'node:test';
import { parseRetentionDays, retentionReviewQueue } from './retention.mjs';

test('retention period accepts only whole days in the supported range', () => {
  for (const input of ['', '0', '-1', '1.5', '1e2', '3651', 'NaN', '01']) assert.equal(parseRetentionDays(input), undefined);
  assert.equal(parseRetentionDays(' 30 '), 30);
  assert.equal(parseRetentionDays('3650'), 3650);
});
test('review queue excludes samples and future dates and includes the exact boundary oldest first', () => {
  const day = 86400000;
  const meetings = [
    { id: 'recent', createdAt: 3 * day + 1 }, { id: 'due', createdAt: 3 * day },
    { id: 'sample', createdAt: day, sample: true }, { id: 'old', createdAt: day },
    { id: 'future', createdAt: 5 * day }, { id: 'invalid', createdAt: NaN },
  ];
  assert.deepEqual(retentionReviewQueue(meetings, 1, 4 * day).map(m => m.id), ['old', 'due']);
  assert.deepEqual(retentionReviewQueue(meetings, undefined, 4 * day), []);
  assert.equal(meetings.length, 6);
});

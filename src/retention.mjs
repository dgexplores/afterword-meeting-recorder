// Retention is a local review aid. It never deletes records automatically.
export const maxRetentionDays = 3650;
export function parseRetentionDays(value) {
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value.trim())) return undefined;
  const days = Number(value.trim());
  return Number.isSafeInteger(days) && days <= maxRetentionDays ? days : undefined;
}
export function retentionReviewQueue(meetings, days, now = Date.now()) {
  if (!parseRetentionDays(String(days)) || !Number.isFinite(now)) return [];
  const age = days * 24 * 60 * 60 * 1000;
  return meetings.filter(meeting => !meeting.sample && Number.isFinite(meeting.createdAt) &&
    meeting.createdAt > 0 && meeting.createdAt <= now - age)
    .sort((a, b) => a.createdAt - b.createdAt);
}

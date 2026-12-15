import { speakerName, type Meeting } from './model';

type Field = { text: string; normalized: string; weight: number; turnId?: string };
export type SearchEntry = { meeting: Meeting; fields: Field[] };
export type MeetingSearchResult = { meeting: Meeting; excerpt?: string; turnId?: string };

function normalize(text: string) {
  return (text.normalize('NFKC').toLocaleLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).join(' ');
}

export function buildMeetingSearchIndex(meetings: Meeting[]): SearchEntry[] {
  return meetings.map(meeting => {
    const fields: Field[] = [];
    function add(text: string | undefined, weight: number, turnId?: string) {
      if (text?.trim()) fields.push({ text, normalized: normalize(text), weight, turnId });
    }
    add(meeting.title, 8);
    add(new Date(meeting.createdAt).toLocaleDateString(), 2);
    for (const name of meeting.participants ?? []) add(name, 6);
    for (const name of Object.values(meeting.speakerNames)) add(name, 6);
    for (const name of Object.values(meeting.actionOwners ?? {})) add(name, 5);
    add(meeting.summary?.topic, 5);
    for (const item of meeting.summary?.highlights ?? []) add(item.text, 4, item.turnIds[0]);
    for (const turn of meeting.turns ?? []) {
      add(speakerName(meeting, turn.speaker), 3, turn.id);
      add(turn.text, 3, turn.id);
    }
    return { meeting, fields };
  });
}

function excerpt(text: string, tokens: string[]) {
  if (text.length <= 150) return text;
  const match = Array.from(text.matchAll(/[\p{L}\p{M}\p{N}]+/gu))
    .find(part => tokens.some(token => normalize(part[0]).includes(token)));
  const start = Math.max(0, (match?.index ?? 0) - 35);
  const end = Math.min(text.length, start + 150);
  return (start ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
}

export function searchMeetings(index: SearchEntry[], query: string): MeetingSearchResult[] {
  const tokens = [...new Set(normalize(query).split(' ').filter(Boolean))];
  if (!tokens.length) return [];
  return index.flatMap(({ meeting, fields }) => {
    if (!tokens.every(token => fields.some(field => field.normalized.includes(token)))) return [];
    const ranked = fields.map(field => ({
      field, count: tokens.filter(token => field.normalized.includes(token)).length,
    })).filter(item => item.count > 0)
      .sort((a, b) => b.count * 10 + b.field.weight - (a.count * 10 + a.field.weight));
    const best = ranked[0];
    const source = ranked.find(item => item.field.turnId && item.count === tokens.length);
    const result: MeetingSearchResult = { meeting };
    if (source) {
      result.turnId = source.field.turnId;
      result.excerpt = excerpt(source.field.text, tokens);
    }
    return [{ result, score: best.count * 10 + best.field.weight }];
  }).sort((a, b) => b.score - a.score || b.result.meeting.createdAt - a.result.meeting.createdAt)
    .map(item => item.result);
}

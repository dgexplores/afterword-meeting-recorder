import type { Highlight, Summary, Turn } from './model';

type Candidate = { turn: Turn; text: string };

const categories: Array<[Highlight['kind'], RegExp]> = [
  ['decision', /\b(?:we (?:agreed|decided|approved|settled on|voted)|the (?:decision|plan) is|let's go with|(?:was|is) approved|we(?:'ll| will) proceed with|humne (?:decide|final) kiya|final (?:hai|kar liya)|maan liya|tay hua)\b|निर्णय|निर्णय लिया|फैसला|तय हुआ|तय किया|मंज़ूर किया/i],
  ['action', /\b(?:I(?:'ll| will| can take)|we(?:'ll| will)|[A-Z][a-z]+ will|action item|(?:my|our) next step|please (?:send|share|check|confirm|update|prepare|bring|review|schedule|follow up)|(?:need|needs) to (?:send|share|check|confirm|update|prepare|bring|review|schedule|follow up)|(?:by|before) (?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|today|\d{1,2}(?::\d{2})?\s*(?:am|pm)?)|main (?:notes|report|bhej)|mai bhej|bhej dunga|bhej dungi|karunga|karungi|karenge|kar denge|kal tak|aaj tak)\b|करूँगा|करूँगी|करेंगे|भेज दूँगा|भेज दूँगी|कल तक|आज तक/i],
  ['question', /\?|\b(?:open question|unresolved question|still unclear|not sure whether|we don't know whether|we need to decide whether|kya|kaise|kab|kyun|hoga|hogi)\b|क्या|कैसे|कब|क्यों|कौन/i],
  ['risk', /\b(?:risk|concern|blocker|issue|challenge|could fail|might fail|may fail|uncertain|dependency|depends on|at risk|potential problem|downside|chinta|mushkil|problem ho sakti|issue aa sakta)\b|जोखिम|चिंता|मुश्किल|समस्या/i],
  ['disagreement', /\b(?:I disagree|we disagree|different view|see it differently|push back|not convinced|I don't think so|I do not think so|on the other hand|rather than|mujhe nahi lagta|main sehmat nahi|alag soch)\b|असहमत|अलग राय|मुझे नहीं लगता/i],
];

const filler = /^(?:yes|yeah|okay|ok|sure|right|thanks|sounds good|great|hello)[.!\s]*$/i;
const ignored = new Set('about after again also because before could getting going have here into just like make meeting need only really said should some than that their them then there these they think this those today very want were what when where which will with would your humne main hum kya kab kaise hai hain tha thi the bhi aur se ko ke ki par tak kal aaj'.split(' '));

function keywords(text: string) {
  const latin = text.toLowerCase().match(/[a-z][a-z-]{3,}/g) ?? [];
  const hindi = text.match(/[\u0900-\u097F]{3,}/g) ?? [];
  return [...latin, ...hindi].filter(word => !ignored.has(word));
}

function sentenceCandidates(turns: Turn[]): Candidate[] {
  return turns.flatMap(turn => (turn.text.match(/[^.!?।]+[.!?।]*/g) ?? [])
    .flatMap(sentence => sentence.split(/,\s+(?=(?:I(?:'ll| will)|we(?:'ll| will| agreed| decided))\b)/i))
    .map(text => ({ turn, text: text.trim() }))
    .filter(({ text }) => text.length > 7 && !filler.test(text)));
}

/** Build a source-linked, deliberately extractive brief. This does not infer intent or ownership. */
export function summarize(turns: Turn[]): Summary {
  const candidates = sentenceCandidates(turns);
  const counts = new Map<string, number>();
  for (const { text } of candidates) {
    for (const word of new Set(keywords(text))) counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  const rank = ({ text }: Candidate) => {
    const words = [...new Set(keywords(text))];
    return words.reduce((sum, word) => sum + (counts.get(word) ?? 0), 0) / Math.sqrt(Math.max(1, words.length));
  };

  const highlights: Highlight[] = [];
  const categoryBySentence = new Set<string>();
  const categorizedTurnIds = new Set<string>();
  for (const [kind, pattern] of categories) {
    for (const candidate of candidates) {
      if (!pattern.test(candidate.text) || (kind === 'action' && candidate.text.endsWith('?'))) continue;
      const key = JSON.stringify([kind, candidate.turn.id, candidate.text]);
      if (categoryBySentence.has(key)) continue;
      categoryBySentence.add(key);
      categorizedTurnIds.add(candidate.turn.id);
      highlights.push({ kind, text: candidate.text, turnIds: [candidate.turn.id] });
    }
  }

  // Choose the most representative sentence for each speaker in each minute.
  // If scores tie, stable sort preserves the original conversation order.
  const bestPointBySlot = new Map<string, Candidate>();
  for (const candidate of candidates) {
    const slot = `${Math.floor(candidate.turn.start / 60)}:${candidate.turn.speaker}`;
    const previous = bestPointBySlot.get(slot);
    if (!previous || rank(candidate) > rank(previous)) bestPointBySlot.set(slot, candidate);
  }
  for (const candidate of bestPointBySlot.values()) {
    if (categorizedTurnIds.has(candidate.turn.id)) continue;
    highlights.push({ kind: 'point', text: candidate.text, turnIds: [candidate.turn.id] });
  }

  const turnById = new Map(turns.map(turn => [turn.id, turn]));
  highlights.sort((a, b) => (turnById.get(a.turnIds[0])?.start ?? 0) - (turnById.get(b.turnIds[0])?.start ?? 0) || a.kind.localeCompare(b.kind));
  const opening = candidates.find(({ text }) => /\b(?:agenda|focus|discuss|goal|today|purpose)\b/i.test(text));
  const topic = [...counts].sort((a, b) => b[1] - a[1]).filter(([, count]) => count > 1)
    .slice(0, 3).map(([word]) => word);
  return {
    topic: opening?.text.slice(0, 150) || (topic.length
      ? topic.map(word => word[0].toUpperCase() + word.slice(1)).join(' · ')
      : candidates[0]?.text.slice(0, 150) || turns[0]?.text.slice(0, 150) || 'Meeting notes'),
    highlights,
  };
}

const decision = /\b(?:we (?:agreed|decided|approved|settled on|voted)|the (?:decision|plan) is|let's go with|(?:was|is) approved|we will proceed with|we'll proceed with|humne (?:decide|final) kiya|final (?:hai|kar liya)|maan liya|tay hua)\b|निर्णय|निर्णय लिया|फैसला|तय हुआ|तय किया|मंज़ूर किया/i;
const action = /\b(?:I(?:'ll| will| can take)|we(?:'ll| will)|[A-Z][a-z]+ will|action item|(?:my|our) next step|please (?:send|share|check|confirm|update|prepare|bring|review|schedule|follow up)|(?:need|needs) to (?:send|share|check|confirm|update|prepare|bring|review|schedule|follow up)|(?:by|before) (?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|today|\d{1,2}(?::\d{2})?\s*(?:am|pm)?)|main (?:notes|report|bhej)|mai bhej|bhej dunga|bhej dungi|karunga|karungi|karenge|kar denge|kal tak|aaj tak)\b|करूँगा|करूँगी|करेंगे|भेज दूँगा|भेज दूँगी|कल तक|आज तक/i;
const question = /\?|\b(?:open question|unresolved question|still unclear|not sure whether|we don't know whether|we need to decide whether|kya|kaise|kab|kyun|hoga|hogi)\b|क्या|कैसे|कब|क्यों|कौन/i;
const risk = /\b(?:risk|concern|blocker|issue|challenge|could fail|might fail|may fail|uncertain|dependency|depends on|at risk|potential problem|downside|chinta|mushkil|problem ho sakti|issue aa sakta)\b|जोखिम|चिंता|मुश्किल|समस्या/i;
const disagreement = /\b(?:I disagree|we disagree|different view|see it differently|push back|not convinced|I don't think so|I do not think so|on the other hand|rather than|mujhe nahi lagta|main sehmat nahi|alag soch)\b|असहमत|अलग राय|मुझे नहीं लगता/i;
const filler = /^(?:yes|yeah|okay|ok|sure|right|thanks|sounds good|great|hello)[.!\s]*$/i;
const ignored = new Set('about after again also because before could getting going have here into just like make meeting need only really said should some than that their them then there these they think this those today very want were what when where which will with would your humne main hum kya kab kaise hai hain tha thi the bhi aur se ko ke ki par tak kal aaj'.split(' '));

function keywords(text) {
  const latin = text.toLowerCase().match(/[a-z][a-z-]{3,}/g) ?? [];
  const hindi = text.match(/[\u0900-\u097F]{3,}/g) ?? [];
  return [...latin, ...hindi].filter(word => !ignored.has(word));
}

function sentenceCandidates(turns) {
  return turns.flatMap(turn => (turn.text.match(/[^.!?]+[.!?]*/g) ?? [])
    .flatMap(sentence => sentence.split(/,\s+(?=(?:I(?:'ll| will)|we(?:'ll| will| agreed| decided))\b)/i))
    .map(text => ({ turn, text: text.trim() }))
    .filter(({ text }) => text.length > 7 && !filler.test(text)));
}

function makeHighlight(kind, candidate) {
  // For a categorized statement, keep the whole turn so an adjacent owner,
  // date, qualification, or counterpoint from that speaker is not cut off.
  const text = kind === 'point' ? candidate.text : candidate.turn.text.trim();
  return { kind, text, turnIds: [candidate.turn.id] };
}

export function summarize(turns) {
  const candidates = sentenceCandidates(turns);
  const counts = new Map();
  for (const { text } of candidates) {
    for (const word of new Set(keywords(text))) counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  const rank = ({ text }) => {
    const words = [...new Set(keywords(text))];
    return words.reduce((sum, word) => sum + (counts.get(word) ?? 0), 0) /
      Math.sqrt(Math.max(1, words.length));
  };
  const topic = [...counts].sort((a, b) => b[1] - a[1]).filter(([, n]) => n > 1)
    .slice(0, 3).map(([word]) => word);
  const opening = candidates.find(({ text }) => /\b(?:agenda|focus|discuss|goal|today|purpose)\b/i.test(text));

  const highlights = [];
  const kinds = [
    ['decision', decision], ['action', action], ['question', question],
    ['risk', risk], ['disagreement', disagreement],
  ];
  for (const [kind, pattern] of kinds) {
    const seen = new Set();
    for (const candidate of candidates) {
      if (!pattern.test(candidate.text) || (kind === 'action' && candidate.text.endsWith('?'))) continue;
      const key = candidate.turn.id + ':' + candidate.text.toLowerCase().replace(/[^a-z0-9 ]/g, '');
      if (seen.has(key)) continue;
      seen.add(key);
      highlights.push(makeHighlight(kind, candidate));
    }
  }

  // Keep a chronological main point for each speaker in each minute. This avoids
  // a single early quote standing in for everything that speaker said later.
  const pointSlots = new Set();
  for (const candidate of [...candidates].sort((a, b) => a.turn.start - b.turn.start || rank(b) - rank(a))) {
    const minute = Math.floor(candidate.turn.start / 60);
    const slot = minute + ':' + candidate.turn.speaker;
    if (pointSlots.has(slot) || filler.test(candidate.text)) continue;
    if (highlights.some(item => item.turnIds[0] === candidate.turn.id && item.text === candidate.text)) continue;
    highlights.push(makeHighlight('point', candidate));
    pointSlots.add(slot);
  }

  // Keep the Brief selective: category cues and one main point per speaker per
  // minute are enough. Chat remains the complete, chronological record.

  highlights.sort((a, b) => {
    const ta = turns.find(turn => turn.id === a.turnIds[0]);
    const tb = turns.find(turn => turn.id === b.turnIds[0]);
    return (ta?.start ?? 0) - (tb?.start ?? 0) || a.kind.localeCompare(b.kind);
  });

  return {
    topic: opening?.text.slice(0, 150) || (topic.length
      ? topic.map(word => word[0].toUpperCase() + word.slice(1)).join(' · ')
      : candidates[0]?.text.slice(0, 150) || ''),
    highlights,
  };
}

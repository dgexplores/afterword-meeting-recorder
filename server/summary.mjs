const decision = /\b(?:we (?:agreed|decided|approved|settled on|voted)|the (?:decision|plan) is|let's go with|(?:was|is) approved|we will proceed with|we'll proceed with)\b/i;
const action = /\b(?:I(?:'ll| will| can take)|we(?:'ll| will)|[A-Z][a-z]+ will|action item|(?:my|our) next step|please (?:send|share|check|confirm|update|prepare|bring|review|schedule|follow up)|(?:need|needs) to (?:send|share|check|confirm|update|prepare|bring|review|schedule|follow up)|(?:by|before) (?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|today|\d{1,2}(?::\d{2})?\s*(?:am|pm)?))\b/i;
const question = /\?|\b(?:open question|unresolved question|still unclear|not sure whether|we don't know whether|we need to decide whether)\b/i;
const risk = /\b(?:risk|concern|blocker|issue|challenge|could fail|might fail|may fail|uncertain|dependency|depends on|at risk|potential problem|downside)\b/i;
const disagreement = /\b(?:I disagree|we disagree|different view|see it differently|push back|not convinced|I don't think so|I do not think so|on the other hand|rather than)\b/i;
const filler = /^(?:yes|yeah|okay|ok|sure|right|thanks|sounds good|great|hello)[.!\s]*$/i;
const ignored = new Set('about after again also because before could getting going have here into just like make meeting need only really said should some than that their them then there these they think this those today very want were what when where which will with would your'.split(' '));

function keywords(text) {
  return (text.toLowerCase().match(/[a-z][a-z-]{3,}/g) ?? []).filter(word => !ignored.has(word));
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
  const coveredTurns = new Set();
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
      coveredTurns.add(candidate.turn.id);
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
    coveredTurns.add(candidate.turn.id);
  }

  // A turn that was not caught by a cue still gets an extractive source quote.
  // The brief therefore points to every speaking turn; the transcript remains
  // the complete record for details between these selected lines.
  for (const turn of turns) {
    if (coveredTurns.has(turn.id)) continue;
    const candidate = candidates.find(item => item.turn.id === turn.id);
    if (candidate) highlights.push(makeHighlight('point', candidate));
  }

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

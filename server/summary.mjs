const decision = /\b(?:we (?:agreed|decided|approved|settled on|voted)|the (?:decision|plan) is|let's go with|(?:was|is) approved)\b/i;
const action = /\b(?:[Ii](?:'ll| will| can take)|[Ww]e(?:'ll| will)|[A-Z][a-z]+ will|action item|(?:my|our) next step)\b/;
const filler = /^(?:yes|yeah|okay|ok|sure|right|thanks|sounds good|great|hello)[.!\s]*$/i;
const ignored = new Set('about after again also because before could getting going have here into just like make meeting need only really said should some than that their them then there these they think this those today very want were what when where which will with would your'.split(' '));

function keywords(text) {
  return (text.toLowerCase().match(/[a-z][a-z-]{3,}/g) ?? []).filter(word => !ignored.has(word));
}

export function summarize(turns) {
  const candidates = turns.flatMap(turn =>
    (turn.text.match(/[^.!?]+[.!?]*/g) ?? [])
      .flatMap(sentence => sentence.split(/,\s+(?=(?:I(?:'ll| will)|we(?:'ll| will| agreed| decided))\b)/i))
      .map(sentence => ({
      turn, text: sentence.trim(),
    })).filter(({ text }) => text.length > 7 && !filler.test(text)),
  );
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
  const opening = candidates.find(({ text }) => /\b(?:agenda|focus|discuss|goal|today)\b/i.test(text));
  const highlights = [];
  const pointSpeakers = new Set();
  for (const { turn, text } of [...candidates].sort((a, b) => rank(b) - rank(a))) {
    if (pointSpeakers.has(turn.speaker)) continue;
    pointSpeakers.add(turn.speaker);
    highlights.push({ kind: 'point', text, turnIds: [turn.id] });
  }
  for (const [kind, pattern] of [['decision', decision], ['action', action]]) {
    const used = new Set();
    for (const { turn, text } of candidates.filter(item => pattern.test(item.text) && !item.text.endsWith('?'))) {
      const key = text.toLowerCase().replace(/[^a-z0-9 ]/g, '');
      if (used.has(key)) continue;
      used.add(key);
      highlights.push({ kind, text, turnIds: [turn.id] });
      if (used.size >= 6) break;
    }
  }
  return {
    topic: opening?.text.slice(0, 150) || (topic.length
      ? topic.map(word => word[0].toUpperCase() + word.slice(1)).join(' · ')
      : candidates[0]?.text.slice(0, 150) || ''),
    highlights,
  };
}

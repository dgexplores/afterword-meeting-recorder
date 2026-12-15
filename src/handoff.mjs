function clock(seconds) {
  const total = Math.floor(Math.max(0, seconds || 0));
  return Math.floor(total / 60).toString().padStart(2, '0') + ':' + (total % 60).toString().padStart(2, '0');
}

function actionId(highlight) {
  return JSON.stringify([highlight.turnIds, highlight.text]);
}

/** Create a compact, one-way text handoff. It intentionally excludes audio and transcript turns. */
export function createTeamHandoff(meeting, locale = 'en-US') {
  const turns = meeting.turns ?? [];
  const items = (meeting.summary?.highlights ?? [])
    .filter(item => item.kind === 'action' || item.kind === 'decision')
    .map(item => ({ item, turn: turns.find(turn => turn.id === item.turnIds[0]) }))
    .filter(entry => entry.turn)
    .sort((a, b) => a.turn.start - b.turn.start);
  const lines = [
    `Afterword · ${meeting.title}`,
    '',
    'Team handoff · Decisions and follow-ups',
    `Meeting date: ${new Date(meeting.createdAt).toLocaleDateString(locale)}`,
  ];
  if (meeting.summary?.topic) lines.push(`Topic: ${meeting.summary.topic}`);
  lines.push('');
  for (const { item, turn } of items) {
    const owner = item.kind === 'action' ? meeting.actionOwners?.[actionId(item)] : undefined;
    const complete = item.kind === 'action' && (meeting.completed ?? []).includes(actionId(item));
    lines.push(`${item.kind === 'decision' ? 'DECISION' : 'FOLLOW-UP'} · ${clock(turn.start)} · Said by ${meeting.speakerNames?.[turn.speaker] ?? `Speaker ${turn.speaker}`}`);
    if (item.kind === 'action') lines.push(`Owner: ${owner || 'Unassigned'} · Status: ${complete ? 'Done' : 'Open'}`);
    lines.push(item.text, '');
  }
  lines.push(
    'Prepared by a meeting participant. Verify wording, owners, and status before relying on or forwarding this handoff.',
    'This export contains selected meeting notes, not audio or the full transcript. The receiving app or recipient may retain a copy outside Afterword.',
  );
  return lines.join('\n');
}

const maxProcessorResponseBytes = 5_000_000;
const maxTurns = 10_000;
const maxTurnTextLength = 12_000;
const maxWordsPerTurn = 3_000;
const maxReviewRangesPerTurn = 500;
const maxHighlights = 10_000;
const highlightKinds = new Set(['point', 'decision', 'action', 'question', 'risk', 'disagreement']);

export async function readBoundedJson(response) {
  const declaredLength = Number(response.headers.get('content-length'));
  if (Number.isFinite(declaredLength) && declaredLength > maxProcessorResponseBytes) {
    throw new Error('The processor response is too large to review safely.');
  }
  const reader = response.body?.getReader();
  if (!reader) throw new Error('The processor returned an empty response.');
  const chunks = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxProcessorResponseBytes) {
        await reader.cancel();
        throw new Error('The processor response is too large to review safely.');
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  try { return JSON.parse(new TextDecoder().decode(bytes)); }
  catch { throw new Error('The processor returned an invalid JSON response.'); }
}

export function assertProcessorResult(data, duration) {
  if (!Number.isFinite(duration) || duration < 0 || !data || typeof data !== 'object' || !Array.isArray(data.turns) ||
      typeof data.summary?.topic !== 'string' || !Array.isArray(data.summary.highlights) ||
      data.turns.length > maxTurns || data.summary.topic.length > 500 ||
      data.summary.highlights.length > maxHighlights) {
    throw new Error('The processor returned incomplete or oversized results.');
  }
  const ids = new Set();
  let previousStart = 0;
  for (const turn of data.turns) {
    if (!turn || typeof turn.id !== 'string' || !turn.id.length || turn.id.length > 128 || ids.has(turn.id) ||
        typeof turn.text !== 'string' || !turn.text.length || turn.text.length > maxTurnTextLength ||
        typeof turn.speaker !== 'string' || !turn.speaker.length || turn.speaker.length > 100 ||
        !Number.isFinite(turn.start) || !Number.isFinite(turn.end) || turn.start < 0 ||
        turn.end > duration + 5 ||
        (turn.unclearWords !== undefined && (!Array.isArray(turn.unclearWords) || turn.unclearWords.length > maxReviewRangesPerTurn || !turn.unclearWords.every(item =>
          Number.isInteger(item?.from) && Number.isInteger(item?.to) && item.from >= 0 && item.to <= turn.text.length && item.to > item.from))) ||
        (turn.reviewReason !== undefined && turn.reviewReason !== 'decoder-limit') ||
        (turn.words !== undefined && (!Array.isArray(turn.words) || turn.words.length > maxWordsPerTurn ||
          !turn.words.every((word, index, words) => typeof word?.text === 'string' &&
            word.text.length > 0 && word.text.length <= 100 && Number.isFinite(word.start) &&
            word.start >= turn.start - 1 && word.start <= turn.end + 1 &&
            (index === 0 || word.start >= words[index - 1].start)))) ||
        turn.start < previousStart || turn.end < turn.start) {
      throw new Error('The processor returned invalid transcript turns.');
    }
    ids.add(turn.id);
    previousStart = turn.start;
  }
  for (const item of data.summary.highlights) {
    if (!item || !highlightKinds.has(item.kind) || typeof item.text !== 'string' || !item.text.length ||
        item.text.length > maxTurnTextLength || !Array.isArray(item.turnIds) || !item.turnIds.length ||
        item.turnIds.length > 20 || !item.turnIds.every(id => typeof id === 'string' && ids.has(id))) {
      throw new Error('The processor returned invalid summary links.');
    }
  }
}

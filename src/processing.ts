import { fetch } from 'expo/fetch';
import { audioFile } from './storage';
import { decryptAudioToCache } from './secureAudio';
import type { Meeting, Summary, TranscriptionLanguage, Turn } from './model';

const maxProcessorResponseBytes = 5_000_000;

async function readBoundedJson(response: Response) {
  const declaredLength = Number(response.headers.get('content-length'));
  if (Number.isFinite(declaredLength) && declaredLength > maxProcessorResponseBytes) {
    throw new Error('The processor response is too large to review safely.');
  }
  const reader = response.body?.getReader();
  if (!reader) throw new Error('The processor returned an empty response.');
  const chunks: Uint8Array[] = [];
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
const maxTurns = 10_000;
const maxTurnTextLength = 12_000;
const maxWordsPerTurn = 3_000;
const maxReviewRangesPerTurn = 500;
const maxHighlights = 10_000;
const highlightKinds = new Set(['point', 'decision', 'action', 'question', 'risk', 'disagreement']);

export function processorUrl(input: string) {
  const url = new URL(input.trim());
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
      url.search || url.hash || url.pathname !== '/') throw new Error('Enter a server URL such as https://processor.example.com.');
  if (url.protocol === 'http:') {
    const host = url.hostname;
    const privateHost = host === 'localhost' || host.endsWith('.local') ||
      /^(?:10|127)\.\d+\.\d+\.\d+$/.test(host) ||
      /^192\.168\.\d+\.\d+$/.test(host) || /^172\.(?:1[6-9]|2[0-9]|3[01])\.\d+\.\d+$/.test(host);
    if (!privateHost) throw new Error('Use HTTPS for addresses outside the local network.');
    if (!__DEV__) throw new Error('Release builds require HTTPS. Use a debug build for local HTTP processing.');
  }
  return url.origin;
}

export async function processMeeting(meeting: Meeting, url: string, token: string, language: TranscriptionLanguage, signal: AbortSignal) {
  if (!url || !token) throw new Error('Set the processor URL and access code first.');
  if (!meeting.filename) throw new Error('This meeting has no recording to process.');
  const file = audioFile(meeting.filename);
  if (!file.exists || !file.size) throw new Error('This recording file could not be found.');
  if (file.size > 24_000_000 || meeting.duration > 3600) {
    throw new Error('Processing supports recordings up to 24 MB and 60 minutes.');
  }
  const readableRecording = await decryptAudioToCache(file, `afterword-decrypted-upload-${meeting.id}-${Date.now()}.m4a`);
  let response;
  try {
    response = await fetch(processorUrl(url) + '/process', {
      method: 'POST', redirect: 'error', headers: { 'Content-Type': 'audio/mp4', Authorization: 'Bearer ' + token, 'X-Afterword-Language': language },
      body: await readableRecording.file.arrayBuffer(), signal,
    });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new Error('Could not reach the processor. Check its address and network connection.');
  } finally {
    readableRecording.release();
  }
  if (!response.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    throw new Error('The processor returned an unexpected response format.');
  }
  const data = await readBoundedJson(response);
  if (!response.ok) {
    const message = typeof data?.error === 'string' ? data.error.slice(0, 300) : 'The processor returned an unexpected response.';
    throw new Error(message);
  }
  if (!Array.isArray(data?.turns) || typeof data?.summary?.topic !== 'string' ||
      !Array.isArray(data.summary.highlights) || data.turns.length > maxTurns ||
      data.summary.topic.length > 500 || data.summary.highlights.length > maxHighlights) {
    throw new Error('The processor returned incomplete or oversized results.');
  }
  const ids = new Set<string>();
  let previousStart = 0;
  for (const turn of data.turns) {
    if (typeof turn?.id !== 'string' || !turn.id.length || turn.id.length > 128 || ids.has(turn.id) ||
        typeof turn?.text !== 'string' || turn.text.length > maxTurnTextLength ||
        typeof turn?.speaker !== 'string' || !turn.speaker.length || turn.speaker.length > 100 ||
        !Number.isFinite(turn.start) || !Number.isFinite(turn.end) || turn.start < 0 ||
        turn.end > meeting.duration + 5 ||
        (turn.unclearWords !== undefined && (!Array.isArray(turn.unclearWords) || turn.unclearWords.length > maxReviewRangesPerTurn || !turn.unclearWords.every((item: any) =>
          Number.isInteger(item?.from) && Number.isInteger(item?.to) && item.from >= 0 && item.to <= turn.text.length && item.to > item.from))) ||
        (turn.reviewReason !== undefined && turn.reviewReason !== 'decoder-limit') ||
        (turn.words !== undefined && (!Array.isArray(turn.words) || turn.words.length > maxWordsPerTurn ||
          !turn.words.every((word: any, index: number, words: any[]) => typeof word?.text === 'string' &&
            word.text.length > 0 && word.text.length <= 100 && Number.isFinite(word.start) &&
            word.start >= turn.start - 1 && word.start <= turn.end + 1 &&
            (index === 0 || word.start >= words[index - 1].start)))) ||
        turn.start < previousStart || turn.end < turn.start) throw new Error('The processor returned invalid transcript turns.');
    ids.add(turn.id);
    previousStart = turn.start;
  }
  for (const item of data.summary.highlights) {
    if (!highlightKinds.has(item?.kind) || typeof item?.text !== 'string' || item.text.length > maxTurnTextLength ||
        !Array.isArray(item.turnIds) || !item.turnIds.length || item.turnIds.length > 20 ||
        !item.turnIds.every((id: string) => typeof id === 'string' && ids.has(id))) {
      throw new Error('The processor returned invalid summary links.');
    }
  }
  return data as { turns: Turn[]; summary: Summary };
}

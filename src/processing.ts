import { fetch } from 'expo/fetch';
import { audioFile } from './storage';
import { decryptAudioToCache } from './secureAudio';
import type { Meeting, Summary, TranscriptionLanguage, Turn } from './model';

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
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error ?? 'The processor returned an unexpected response.');
  if (!Array.isArray(data?.turns) || typeof data?.summary?.topic !== 'string' ||
      !Array.isArray(data.summary.highlights)) throw new Error('The processor returned incomplete results.');
  const ids = new Set<string>();
  let previousStart = 0;
  for (const turn of data.turns) {
    if (typeof turn?.id !== 'string' || ids.has(turn.id) || typeof turn?.text !== 'string' ||
        typeof turn?.speaker !== 'string' || !Number.isFinite(turn.start) || !Number.isFinite(turn.end) ||
        (turn.unclearWords !== undefined && (!Array.isArray(turn.unclearWords) || !turn.unclearWords.every((item: any) =>
          Number.isInteger(item?.from) && Number.isInteger(item?.to) && item.from >= 0 && item.to <= turn.text.length && item.to > item.from))) ||
        turn.start < previousStart || turn.end < turn.start) throw new Error('The processor returned invalid transcript turns.');
    ids.add(turn.id);
    previousStart = turn.start;
  }
  for (const item of data.summary.highlights) {
    if (!['point', 'decision', 'action', 'question', 'risk', 'disagreement'].includes(item?.kind) || typeof item?.text !== 'string' ||
        !Array.isArray(item.turnIds) || !item.turnIds.length || !item.turnIds.every((id: string) => ids.has(id))) {
      throw new Error('The processor returned invalid summary links.');
    }
  }
  return data as { turns: Turn[]; summary: Summary };
}

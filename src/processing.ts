import { fetch } from 'expo/fetch';
import { audioFile } from './storage';
import { decryptAudioToCache } from './secureAudio';
import type { Meeting, Summary, TranscriptionLanguage, Turn } from './model';
import { assertProcessorResult, readBoundedJson } from './processing-response.mjs';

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
    const error = data && typeof data === 'object' && 'error' in data ? data.error : undefined;
    const message = typeof error === 'string' ? error.slice(0, 300) : 'The processor returned an unexpected response.';
    throw new Error(message);
  }
  assertProcessorResult(data, meeting.duration);
  return data as { turns: Turn[]; summary: Summary };
}

import { ModelDownloadManager, createSTT, createOfflineSpeakerDiarization, detectSttModel, listModelsAtPath } from 'expo-sherpa-onnx';
import type { ModelManifest, ModelState, ModelStateListener } from 'expo-sherpa-onnx';
import Converter from '../modules/afterword-audio/src/AfterwordAudioConverterModule';
import { File, Paths } from 'expo-file-system';
import { audioFile } from './storage';
import { actionId, type Highlight, type Meeting, type Summary, type TranscriptionLanguage, type Turn } from './model';

const modelBase = 'https://github.com/k2-fsa/sherpa-onnx/releases/download';
export const offlineModels: ModelManifest = {
  afterword_whisper_base: {
    useCase: 'asr-offline', url: `${modelBase}/asr-models/sherpa-onnx-whisper-base.tar.bz2`,
    archiveFormat: 'tar.bz2', version: 'sherpa-onnx-base-int8-2026-11', sizeBytes: 207_557_382,
    expectedDir: 'afterword-whisper-base',
  },
  afterword_speaker_segmentation: {
    useCase: 'speaker-diarization', url: `${modelBase}/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2`,
    archiveFormat: 'tar.bz2', version: 'pyannote-segmentation-3.0', sizeBytes: 6_958_444,
    expectedDir: 'afterword-speaker-segmentation',
  },
  afterword_speaker_embedding: {
    useCase: 'speaker-embedding', url: `${modelBase}/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx`,
    archiveFormat: 'raw', version: '3dspeaker-eres2net-base-16k', sizeBytes: 39_593_762,
    expectedDir: 'afterword-speaker-embedding',
  },
};

ModelDownloadManager.initialize(offlineModels);

export function offlineModelStates() {
  return Object.keys(offlineModels).map(id => ({ id, state: ModelDownloadManager.getModelState(id) }));
}

export function watchOfflineModels(listener: ModelStateListener) {
  return ModelDownloadManager.subscribe(listener);
}

export async function downloadOfflineModels() {
  for (const id of Object.keys(offlineModels)) await ModelDownloadManager.ensureModelReady(id, { maxRetries: 3 });
}

function pathForNative(uri: string) {
  if (uri.startsWith('file://')) return decodeURIComponent(uri.slice('file://'.length));
  return uri;
}

function offlineSummary(turns: Turn[]): Summary {
  const topicStop = new Set('about after again also because before could getting going have here into just like make meeting need only really said should some than that their them then there these they think this those today very want were what when where which will would your'.split(' '));
  const cues: Array<[Highlight['kind'], RegExp]> = [
    ['decision', /\b(?:agreed|decided|approved|settled on|decision|finalized|we will proceed)\b|निर्णय|फैसला|तय हुआ/i],
    ['action', /\b(?:action item|i will|i'll|we will|we'll|please (?:send|share|check|confirm|update|prepare|review)|need to|by (?:monday|tuesday|wednesday|thursday|friday|tomorrow))\b|करूँगा|करूँगी|भेज दूँगा|कल तक/i],
    ['question', /\?|\b(?:open question|unresolved|still unclear|not sure whether|kya|kaise|kab|kyun)\b|क्या|कैसे|कब|क्यों/i],
    ['risk', /\b(?:risk|concern|blocker|issue|challenge|uncertain|dependency|at risk)\b|जोखिम|चिंता|समस्या/i],
    ['disagreement', /\b(?:disagree|different view|push back|not convinced|on the other hand)\b|असहमत|अलग राय/i],
  ];
  const highlights: Highlight[] = [];
  for (const turn of turns) {
    const text = turn.text.trim();
    if (text.length < 10) continue;
    for (const [kind, cue] of cues) if (cue.test(text)) highlights.push({ kind, text, turnIds: [turn.id] });
  }
  const slots = new Set<string>();
  for (const turn of turns) {
    const key = `${Math.floor(turn.start / 60)}:${turn.speaker}`;
    if (slots.has(key) || turn.text.trim().length < 16) continue;
    slots.add(key);
    if (!highlights.some(item => item.turnIds[0] === turn.id)) highlights.push({ kind: 'point', text: turn.text.trim(), turnIds: [turn.id] });
  }
  highlights.sort((a, b) => (turns.find(t => t.id === a.turnIds[0])?.start ?? 0) - (turns.find(t => t.id === b.turnIds[0])?.start ?? 0));
  const words = turns.flatMap(turn => turn.text.toLowerCase().match(/[a-z]{4,}|[\u0900-\u097f]{3,}/g) ?? [])
    .filter(word => !topicStop.has(word));
  const counts = new Map<string, number>();
  for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
  const topic = [...counts].filter(([, count]) => count > 1).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([word]) => word).join(' · ');
  return { topic: topic || turns[0]?.text.slice(0, 120) || 'Meeting notes', highlights };
}

function flagUnclear(text: string) {
  const spans: Array<{ from: number; to: number }> = [];
  const pattern = /\[(?:inaudible|unintelligible|unclear|unknown)\]|\b(?:inaudible|unintelligible)\b/gi;
  for (const match of text.matchAll(pattern)) if (match.index !== undefined) spans.push({ from: match.index, to: match.index + match[0].length });
  return spans.length ? spans : undefined;
}

export async function processMeetingOffline(meeting: Meeting, language: TranscriptionLanguage) {
  if (!meeting.filename) throw new Error('This meeting has no saved recording.');
  const recording = audioFile(meeting.filename);
  if (!recording.exists || !recording.size) throw new Error('The saved recording could not be found.');
  await downloadOfflineModels();
  const modelRoot = ModelDownloadManager.getLocalPath('afterword_whisper_base');
  const segmentationRoot = ModelDownloadManager.getLocalPath('afterword_speaker_segmentation');
  const embeddingRoot = ModelDownloadManager.getLocalPath('afterword_speaker_embedding');
  if (!modelRoot || !segmentationRoot || !embeddingRoot) throw new Error('Offline speech models are not ready. Open Speech settings and download the language pack.');
  const found = await detectSttModel(pathForNative(modelRoot));
  if (found.type !== 'whisper' || !found.files.encoder || !found.files.decoder || !found.tokensPath) throw new Error('The downloaded multilingual speech model is incomplete. Delete it in Speech settings and download again.');
  const whisperFiles = await listModelsAtPath(pathForNative(modelRoot), true);
  const encoder = whisperFiles.find(path => /base-encoder\.int8\.onnx$/i.test(path)) ?? found.files.encoder;
  const decoder = whisperFiles.find(path => /base-decoder\.int8\.onnx$/i.test(path)) ?? found.files.decoder;
  const useInt8 = /\.int8\.onnx$/i.test(encoder) && /\.int8\.onnx$/i.test(decoder);
  if (useInt8) {
    for (const path of whisperFiles.filter(path => /base-(?:encoder|decoder)\.onnx$/i.test(path))) new File(`file://${path}`).delete();
  }

  const wav = new File(Paths.cache, `afterword-${meeting.id}-16k.wav`);
  const asr = await createSTT({
    featConfig: { sampleRate: 16000, featureDim: 80 },
    modelConfig: {
      whisper: {
        encoder, decoder,
        language: language === 'auto' ? '' : language, task: 'transcribe',
        enableSegmentTimestamps: true, enableTokenTimestamps: false,
      },
      tokens: found.tokensPath, numThreads: 2, provider: 'cpu', modelType: 'whisper',
    } as any,
  });
  let diarizer: Awaited<ReturnType<typeof createOfflineSpeakerDiarization>> | undefined;
  try {
    await Converter.convertToMonoWav(recording.uri, wav.uri, 16000);
    const segmentationFiles = await listModelsAtPath(pathForNative(segmentationRoot), true);
    const embeddingFiles = await listModelsAtPath(pathForNative(embeddingRoot), true);
    const segmentationModel = segmentationFiles.find(path => /model\.int8\.onnx$/i.test(path)) ?? segmentationFiles.find(path => /model\.onnx$/i.test(path));
    const embeddingModel = embeddingFiles.find(path => /3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k\.onnx$/i.test(path));
    if (!segmentationModel || !embeddingModel) throw new Error('Speaker model files are missing. Delete and download the offline pack again.');
    diarizer = await createOfflineSpeakerDiarization({
      segmentation: { pyannote: { model: pathForNative(segmentationModel) }, numThreads: 2, provider: 'cpu' },
      embedding: { model: pathForNative(embeddingModel), numThreads: 2, provider: 'cpu' },
      clustering: { numClusters: -1, threshold: 0.5 },
      minDurationOn: 0.2, minDurationOff: 0.5,
    });
    const nativeTurns = await diarizer.transcribeAndDiarizeFile(asr.handle, pathForNative(wav.uri));
    const turns: Turn[] = nativeTurns.filter(item => item.text.trim()).map((item, index) => {
      const text = item.text.trim();
      return {
        id: `${meeting.id}-offline-${index}`,
        start: Math.max(0, item.start), end: Math.max(item.start, item.end),
        speaker: `speaker-${item.speaker}`, text, unclearWords: flagUnclear(text),
      };
    }).sort((a, b) => a.start - b.start);
    if (!turns.length) throw new Error('No speech was recognized. The audio is still saved; check microphone quality or choose another language hint.');
    return { turns, summary: offlineSummary(turns) };
  } finally {
    await diarizer?.destroy();
    await asr.destroy();
    if (wav.exists) wav.delete();
  }
}

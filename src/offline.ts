import SherpaOnnx, { createSTT, createOfflineSpeakerDiarization, detectSttModel } from 'expo-sherpa-onnx';
import type { ModelState, ModelStateListener } from 'expo-sherpa-onnx';
import Converter from '../modules/afterword-audio/src/AfterwordAudioConverterModule';
import { Asset } from 'expo-asset';
import { Directory, File, Paths } from 'expo-file-system';
import { audioFile } from './storage';
import { actionId, type Highlight, type Meeting, type Summary, type TranscriptionLanguage, type Turn } from './model';

const modelId = 'afterword_offline_model_pack';
const modelRoot = new Directory(Paths.document, 'AfterwordOfflineModels');
const whisperRoot = new Directory(modelRoot, 'afterword-whisper-base-attention');
const hinglishRoot = new Directory(modelRoot, 'afterword-whisper-base-hinglish-attention');
const segmentationRoot = new Directory(modelRoot, 'afterword-speaker-segmentation');
const embeddingRoot = new Directory(modelRoot, 'afterword-speaker-embedding');
const modelPackAsset = require('../assets/generated/AfterwordOfflineModelPack.tar.bz2') as number;
const listeners = new Set<ModelStateListener>();
let modelState: ModelState = { status: 'MISSING', progress: null, error: null, localPath: null, version: 'attention-base-2026-11' };
let modelInstallPromise: Promise<void> | undefined;

export function isOfflineSmokeRequested() {
  return Converter.isOfflineSmokeRequested();
}

function modelFilesReady() {
  return new File(whisperRoot, 'base-encoder.int8.onnx').exists &&
    new File(whisperRoot, 'base-decoder.int8.onnx').exists &&
    new File(whisperRoot, 'base-tokens.txt').exists &&
    new File(hinglishRoot, 'base-hinglish-encoder.int8.onnx').exists &&
    new File(hinglishRoot, 'base-hinglish-decoder.int8.onnx').exists &&
    new File(hinglishRoot, 'base-hinglish-tokens.txt').exists &&
    new File(segmentationRoot, 'model.int8.onnx').exists &&
    new File(embeddingRoot, '3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx').exists;
}

function setModelState(state: ModelState) {
  modelState = state;
  for (const listener of listeners) listener(modelId, state);
}

export function offlineModelStates() {
  if (modelFilesReady() && modelState.status !== 'READY') {
    modelState = { status: 'READY', progress: null, error: null, localPath: modelRoot.uri, version: 'attention-base-2026-11' };
  }
  return [{ id: modelId, state: modelState }];
}

export function watchOfflineModels(listener: ModelStateListener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export async function downloadOfflineModels() {
  if (modelFilesReady()) {
    setModelState({ status: 'READY', progress: null, error: null, localPath: modelRoot.uri, version: 'attention-base-2026-11' });
    return;
  }
  if (modelInstallPromise) return modelInstallPromise;
  modelInstallPromise = installBundledModels();
  try {
    await modelInstallPromise;
  } finally {
    modelInstallPromise = undefined;
  }
}

async function installBundledModels() {
  setModelState({ status: 'DOWNLOADING', progress: null, error: null, localPath: null, version: null });
  try {
    const asset = await Asset.fromModule(modelPackAsset).downloadAsync();
    if (!asset.localUri) throw new Error('The bundled offline speech pack is missing from this installation. Reinstall Afterword.');
    setModelState({ status: 'EXTRACTING', progress: null, error: null, localPath: null, version: null });
    // The archive extractor replaces its target directory when force=true. Never
    // point it at Documents: that directory also contains the user's meetings
    // and recordings. Unpack into an isolated cache child, then move only the
    // model folder into the persistent Documents model location.
    const unpackDirectory = new Directory(Paths.cache, `AfterwordOfflineModelInstall-${Date.now()}`);
    if (unpackDirectory.exists) unpackDirectory.delete();
    if (modelRoot.exists) modelRoot.delete();
    try {
      const result = await SherpaOnnx.extractTarBz2(pathForNative(asset.localUri), pathForNative(unpackDirectory.uri));
      if (!result.success) throw new Error(result.reason ?? 'The bundled offline model pack could not be installed. Reinstall Afterword.');
      const extractedModelRoot = new Directory(unpackDirectory, 'AfterwordOfflineModels');
      if (!extractedModelRoot.exists) throw new Error('The offline speech pack did not contain its model folder. Reinstall Afterword.');
      await extractedModelRoot.move(modelRoot);
      if (!modelFilesReady()) throw new Error('The bundled offline speech models are incomplete. Reinstall Afterword.');
    } finally {
      if (unpackDirectory.exists) unpackDirectory.delete();
    }
    setModelState({ status: 'READY', progress: null, error: null, localPath: modelRoot.uri, version: 'attention-base-2026-11' });
  } catch (issue) {
    const message = issue instanceof Error ? issue.message : 'The bundled offline model pack could not be installed.';
    setModelState({ status: 'ERROR', progress: null, error: message, localPath: null, version: null });
    throw issue;
  }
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

function timedWords(tokens: string[], timestamps: number[], offset: number, turnEnd: number, text: string) {
  if (!tokens.length || tokens.length !== timestamps.length || tokens.join('').trim() !== text.trim()) return undefined;

  const words: Array<{ text: string; start: number }> = [];
  let current = '';
  let currentStart = 0;
  const flush = () => {
    const word = current.trim();
    if (word) words.push({ text: word, start: Math.min(turnEnd, Math.max(offset, currentStart)) });
    current = '';
  };

  tokens.forEach((token, index) => {
    if (!token) return;
    if (/^\s/u.test(token) && current) flush();
    const piece = token.trimStart();
    if (!piece) return;
    if (!current) currentStart = offset + timestamps[index];
    current += piece;
  });
  flush();
  return words.length ? words : undefined;
}

export async function processMeetingOffline(meeting: Meeting, language: TranscriptionLanguage) {
  if (!meeting.filename) throw new Error('This meeting has no saved recording.');
  const recording = audioFile(meeting.filename);
  if (!recording.exists || !recording.size) throw new Error('The saved recording could not be found.');
  await downloadOfflineModels();
  if (!recording.exists || !recording.size) throw new Error('The saved recording is missing after installing speech models. Your other meetings are unchanged; try restoring the audio file or contact support.');
  if (!modelFilesReady()) throw new Error('Offline speech pack is not installed. Open Speech & processing and install the included pack.');
  // Use a code-switch-tuned Whisper model for adaptive and Hindi modes. Its Hindi
  // prompt emits conversational Hindi in Roman letters while retaining English words.
  const useHinglish = language !== 'en';
  const asrRoot = useHinglish ? hinglishRoot : whisperRoot;
  const modelPrefix = useHinglish ? 'base-hinglish' : 'base';
  const found = await detectSttModel(pathForNative(asrRoot.uri));
  const encoderFile = new File(asrRoot, `${modelPrefix}-encoder.int8.onnx`);
  const decoderFile = new File(asrRoot, `${modelPrefix}-decoder.int8.onnx`);
  const tokensFile = new File(asrRoot, `${modelPrefix}-tokens.txt`);
  if (found.type !== 'whisper' || !encoderFile.exists || !decoderFile.exists || !tokensFile.exists) throw new Error('The bundled multilingual speech model is incomplete. Reinstall Afterword or rebuild the offline model pack.');
  // expo-sherpa-onnx returns relative model paths from its iOS directory walk.
  // Resolve known pack filenames through expo-file-system so native Sherpa always
  // receives absolute paths on both platforms.
  const encoder = pathForNative(encoderFile.uri);
  const decoder = pathForNative(decoderFile.uri);
  const tokensPath = pathForNative(tokensFile.uri);

  const wav = new File(Paths.cache, `afterword-${meeting.id}-16k.wav`);
  const recognizerConfig = (prompt: string) => ({
    featConfig: { sampleRate: 16000, featureDim: 80 },
    decodingMethod: 'greedy_search',
    modelConfig: {
      whisper: {
        encoder, decoder,
        language: prompt, task: 'transcribe',
        enableSegmentTimestamps: true, enableTokenTimestamps: true,
      },
      tokens: tokensPath, numThreads: 2, provider: 'cpu', modelType: 'whisper',
    } as any,
  });
  let asr = await createSTT(recognizerConfig(useHinglish ? 'hi' : language));
  let diarizer: Awaited<ReturnType<typeof createOfflineSpeakerDiarization>> | undefined;
  try {
    try {
      await Converter.convertToMonoWav(recording.uri, wav.uri, 16000);
    } catch (issue) {
      if (await isOfflineSmokeRequested()) {
        const cause = issue instanceof Error ? issue.message : String(issue);
        throw new Error(`Audio path diagnostic: Expo sees source exists=${recording.exists}, size=${recording.size}, uri=${recording.uri}; ${cause}`);
      }
      throw issue;
    }
    const segmentationFile = new File(segmentationRoot, 'model.int8.onnx');
    const embeddingFile = new File(embeddingRoot, '3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx');
    if (!segmentationFile.exists || !embeddingFile.exists) throw new Error('Speaker model files are missing. Reinstall Afterword or rebuild the offline model pack.');
    diarizer = await createOfflineSpeakerDiarization({
      segmentation: { pyannote: { model: pathForNative(segmentationFile.uri) }, numThreads: 2, provider: 'cpu' },
      embedding: { model: pathForNative(embeddingFile.uri), numThreads: 2, provider: 'cpu' },
      // A roster is a user-provided speaker-count hint, not an identity prediction.
      // Use that count to reduce over-splitting; let clustering infer the count when absent.
      clustering: { numClusters: meeting.participants && meeting.participants.length >= 2 ? meeting.participants.length : -1, threshold: 0.5 },
      minDurationOn: 0.2, minDurationOff: 0.5,
    });
    let nativeTurns = await diarizer.transcribeAndDiarizeFile(asr.handle, pathForNative(wav.uri));
    // A code-switch clip can sometimes produce only blank Whisper tokens with the
    // Hindi prompt. Retry once with the English prompt before declaring no speech;
    // the same on-device Hinglish model still emits Roman Hindi and English.
    if (useHinglish && !nativeTurns.some(item => item.text.trim())) {
      await asr.destroy();
      asr = await createSTT(recognizerConfig('en'));
      nativeTurns = await diarizer.transcribeAndDiarizeFile(asr.handle, pathForNative(wav.uri));
    }
    const turns: Turn[] = nativeTurns.filter(item => item.text.trim()).map((item, index) => {
      const text = item.text.trim();
      return {
        id: `${meeting.id}-offline-${index}`,
        start: Math.max(0, item.start), end: Math.max(item.start, item.end),
        speaker: `speaker-${item.speaker}`, text,
        words: timedWords(item.tokens ?? [], item.timestamps ?? [], item.start, item.end, text),
        unclearWords: flagUnclear(text),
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

import SherpaOnnx, { createSTT, createOfflineSpeakerDiarization, createSpokenLanguageIdentification, detectSttModel } from 'expo-sherpa-onnx';
import type { DiarizationSegment, OfflineRecognizerChunk } from 'expo-sherpa-onnx';
import type { ModelState, ModelStateListener } from 'expo-sherpa-onnx';
import { Platform } from 'react-native';
import Converter from '../modules/afterword-audio/src/AfterwordAudioConverterModule';
import { Asset } from 'expo-asset';
import { Directory, File, Paths } from 'expo-file-system';
import { audioFile } from './storage';
import { actionId, type Highlight, type Meeting, type Summary, type TranscriptionLanguage, type Turn } from './model';
import { decryptAudioToCache } from './secureAudio';

const modelId = 'afterword_offline_model_pack';
const modelRoot = new Directory(Paths.document, 'AfterwordOfflineModels');
const whisperRoot = new Directory(modelRoot, 'afterword-whisper-base-attention');
const whisperEnglishRoot = new Directory(modelRoot, 'afterword-whisper-base-en-attention');
const segmentationRoot = new Directory(modelRoot, 'afterword-speaker-segmentation');
const shrutiFile = new File(modelRoot, 'shruti.cact');
const modelPackAsset = require('../assets/generated/AfterwordOfflineModelPack.tar.bz2') as number;
const listeners = new Set<ModelStateListener>();
const modelVersion = 'whisper-base-base-en-shruti-cactus-4.1.0-2026-12';
let modelState: ModelState = { status: 'MISSING', progress: null, error: null, localPath: null, version: modelVersion };
let modelInstallPromise: Promise<void> | undefined;

export function isOfflineSmokeRequested() {
  return Converter.isOfflineSmokeRequested();
}

function modelFilesReadyAt(root: Directory) {
  const requiredFiles = [
    new File(root, 'afterword-whisper-base-attention/base-encoder.int8.onnx'),
    new File(root, 'afterword-whisper-base-attention/base-decoder.int8.onnx'),
    new File(root, 'afterword-whisper-base-attention/base-tokens.txt'),
    new File(root, 'afterword-whisper-base-en-attention/base.en-encoder.int8.onnx'),
    new File(root, 'afterword-whisper-base-en-attention/base.en-decoder.int8.onnx'),
    new File(root, 'afterword-whisper-base-en-attention/base.en-tokens.txt'),
    new File(root, 'shruti.cact'),
    new File(root, 'afterword-speaker-segmentation/model.int8.onnx'),
    new File(root, 'afterword-speaker-embedding/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx'),
  ];
  const incompleteFiles = requiredFiles.filter(file => !file.exists || (file.size ?? 0) <= 0);
  if (incompleteFiles.length) {
    console.error(`[AFTERWORD_MODEL_PACK_INVALID] ${incompleteFiles.map(file => `${file.name}:${file.exists ? file.size ?? 'unknown' : 'missing'}`).join(', ')}`);
  }
  return incompleteFiles.length === 0;
}

function cleanPreviousModelPack() {
  const previousModelRoot = new Directory(Paths.document, 'AfterwordOfflineModels.previous');
  try { if (previousModelRoot.exists) previousModelRoot.delete(); } catch { /* Current valid models remain usable if cleanup fails. */ }
}

function modelDirectory(name: 'AfterwordOfflineModels' | 'AfterwordOfflineModels.previous') {
  return new Directory(Paths.document, name);
}

function modelFilesReady() {
  return modelFilesReadyAt(modelRoot);
}

function setModelState(state: ModelState) {
  modelState = state;
  for (const listener of listeners) listener(modelId, state);
}

export function offlineModelStates() {
  if (modelFilesReady() && modelState.status !== 'READY') {
    modelState = { status: 'READY', progress: null, error: null, localPath: modelRoot.uri, version: modelVersion };
  }
  return [{ id: modelId, state: modelState }];
}

export function watchOfflineModels(listener: ModelStateListener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export async function downloadOfflineModels() {
  if (modelFilesReady()) {
    cleanPreviousModelPack();
    setModelState({ status: 'READY', progress: null, error: null, localPath: modelRoot.uri, version: modelVersion });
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
    const previousModelRoot = modelDirectory('AfterwordOfflineModels.previous');
    if (previousModelRoot.exists) {
      if (modelFilesReady()) {
        previousModelRoot.delete();
      } else {
        const damagedModelRoot = modelDirectory('AfterwordOfflineModels');
        if (damagedModelRoot.exists) damagedModelRoot.delete();
        await modelDirectory('AfterwordOfflineModels.previous').move(modelDirectory('AfterwordOfflineModels'));
      }
    }
    const asset = await Asset.fromModule(modelPackAsset).downloadAsync();
    if (!asset.localUri) throw new Error('The bundled offline speech pack is missing from this installation. Reinstall Afterword.');
    setModelState({ status: 'EXTRACTING', progress: null, error: null, localPath: null, version: null });
    // The archive extractor replaces its target directory when force=true. Never
    // point it at Documents: that directory also contains the user's meetings
    // and recordings. Unpack into an isolated cache child, then move only the
    // model folder into the persistent Documents model location.
    const unpackDirectory = new Directory(Paths.cache, `AfterwordOfflineModelInstall-${Date.now()}`);
    for (const entry of Paths.cache.list()) {
      if (entry instanceof Directory && /^AfterwordOfflineModelInstall-\d+$/.test(entry.name)) entry.delete();
    }
    try {
      const result = await SherpaOnnx.extractTarBz2(pathForNative(asset.localUri), pathForNative(unpackDirectory.uri));
      if (!result.success) throw new Error(result.reason ?? 'The bundled offline model pack could not be installed. Reinstall Afterword.');
      const extractedModelRoot = new Directory(unpackDirectory, 'AfterwordOfflineModels');
      if (!modelFilesReadyAt(extractedModelRoot)) throw new Error('The bundled offline speech models are incomplete. Reinstall Afterword.');
      let movedPreviousModels = false;
      try {
        const currentModelRoot = modelDirectory('AfterwordOfflineModels');
        if (currentModelRoot.exists) {
          await currentModelRoot.move(modelDirectory('AfterwordOfflineModels.previous'));
          movedPreviousModels = true;
        }
        await extractedModelRoot.move(modelDirectory('AfterwordOfflineModels'));
        if (!modelFilesReady()) throw new Error('The bundled offline speech models are incomplete. Reinstall Afterword.');
      } catch (error) {
        const failedModelRoot = modelDirectory('AfterwordOfflineModels');
        if (failedModelRoot.exists && movedPreviousModels) failedModelRoot.delete();
        const backupModelRoot = modelDirectory('AfterwordOfflineModels.previous');
        if (movedPreviousModels && backupModelRoot.exists) {
          await backupModelRoot.move(modelDirectory('AfterwordOfflineModels'));
        }
        throw error;
      }
      if (movedPreviousModels) {
        const previousModelRootAfterMove = modelDirectory('AfterwordOfflineModels.previous');
        if (previousModelRootAfterMove.exists) previousModelRootAfterMove.delete();
      }
    } finally {
      if (unpackDirectory.exists) unpackDirectory.delete();
    }
    setModelState({ status: 'READY', progress: null, error: null, localPath: modelRoot.uri, version: modelVersion });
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

type SpokenWord = { text: string; start: number; speaker: string; needsReview: boolean; reviewReason?: 'decoder-limit' };
type ShrutiWord = { word: string; start: number; end: number; probability?: number };
type ShrutiWindow = { start: number; result: { text: string; words?: ShrutiWord[] } };

function speakerAt(time: number, segments: DiarizationSegment[], participantCount: number) {
  if (participantCount === 1) return 'speaker-0';
  const containing = segments.filter(segment => segment.start <= time && segment.end > time);
  if (containing.length) return `speaker-${containing.sort((a, b) => b.end - b.start - (a.end - a.start))[0].speaker}`;
  const nearest = segments.map(segment => ({
    segment,
    distance: time < segment.start ? segment.start - time : time > segment.end ? time - segment.end : 0,
  })).sort((a, b) => a.distance - b.distance)[0];
  return nearest && nearest.distance <= 0.45 ? `speaker-${nearest.segment.speaker}` : 'unknown';
}

function wordsFromChunks(chunks: OfflineRecognizerChunk[], overlapSeconds: number, maxTokensPerSecond: number) {
  const words: Array<{ text: string; start: number; needsReview: boolean }> = [];
  for (const [index, chunk] of chunks.entries()) {
    // Adjacent windows overlap to give Whisper context. The midpoint of that
    // overlap owns the token, preventing duplicate words in the final transcript.
    const lower = index === 0 ? 0 : chunk.start + overlapSeconds / 2;
    const upper = index + 1 < chunks.length
      ? chunks[index + 1].start + overlapSeconds / 2
      : chunk.end;
    // Whisper may emit the configured maximum without an end token. Mark every
    // transcript turn in that audio window for listening and correction.
    const tokenLimit = Math.floor((chunk.end - chunk.start) * maxTokensPerSecond);
    const needsReview = (chunk.tokens?.length ?? 0) >= tokenLimit - 1;
    const decoded = timedWords(chunk.tokens ?? [], chunk.timestamps ?? [], chunk.start, chunk.end, chunk.text);
    for (const word of decoded ?? []) {
      if (word.start >= lower && word.start < upper) words.push({ ...word, needsReview });
    }
  }
  return words.sort((a, b) => a.start - b.start);
}

function turnsFromWords(words: SpokenWord[], meetingId: string, segments: DiarizationSegment[]): Turn[] {
  const grouped: Array<{ speaker: string; words: SpokenWord[] }> = [];
  for (const word of words) {
    const current = grouped[grouped.length - 1];
    const previous = current?.words[current.words.length - 1];
    if (!current || current.speaker !== word.speaker || word.start - previous.start > 1.35) {
      grouped.push({ speaker: word.speaker, words: [word] });
    } else {
      current.words.push(word);
    }
  }
  return grouped.map((group, index) => {
    const first = group.words[0];
    const last = group.words[group.words.length - 1];
    const words = group.words.map(({ text, start }) => ({ text, start }));
    const text = words.map(word => word.text).join(' ').replace(/\s+([,.;!?।])/gu, '$1').trim();
    const unclearWords = [...(flagUnclear(text) ?? [])];
    let cursor = 0;
    for (const word of group.words) {
      const from = cursor;
      const to = from + word.text.length;
      if (word.needsReview && to > from) unclearWords.push({ from, to });
      cursor = to + 1;
    }
    const segmentEnd = Math.max(...group.words.map(word => {
      const segment = segments.find(item => `speaker-${item.speaker}` === group.speaker && item.start <= word.start && item.end > word.start);
      return segment?.end ?? word.start + 0.35;
    }));
    return {
      id: `${meetingId}-offline-${index}`,
      start: first.start,
      end: Math.max(last.start + 0.15, Math.min(segmentEnd, last.start + 0.8)),
      speaker: group.speaker,
      text,
      words,
      unclearWords: unclearWords.length ? unclearWords : undefined,
      reviewReason: group.words.some(word => word.reviewReason === 'decoder-limit') ? 'decoder-limit' as const : undefined,
    };
  }).filter(turn => turn.text.length > 0);
}

export async function processMeetingOffline(meeting: Meeting, language: TranscriptionLanguage) {
  if (!meeting.filename) throw new Error('This meeting has no saved recording.');
  const recording = audioFile(meeting.filename);
  if (!recording.exists || !recording.size) throw new Error('The saved recording could not be found.');
  await downloadOfflineModels();
  if (!recording.exists || !recording.size) throw new Error('The saved recording is missing after installing speech models. Your other meetings are unchanged; try restoring the audio file or contact support.');
  if (!modelFilesReady()) throw new Error('Offline speech pack is not installed. Open Speech & processing and install the included pack.');
  const baseEncoderFile = new File(whisperRoot, 'base-encoder.int8.onnx');
  const baseDecoderFile = new File(whisperRoot, 'base-decoder.int8.onnx');
  const baseTokensFile = new File(whisperRoot, 'base-tokens.txt');
  const found = await detectSttModel(pathForNative(whisperRoot.uri));
  if (found.type !== 'whisper' || !baseEncoderFile.exists || !baseDecoderFile.exists || !baseTokensFile.exists) throw new Error('The bundled multilingual speech model is incomplete. Reinstall Afterword or rebuild the offline model pack.');
  // expo-sherpa-onnx returns relative model paths from its iOS directory walk.
  // Resolve known pack filenames through expo-file-system so native Sherpa always
  // receives absolute paths on both platforms.
  const baseEncoder = pathForNative(baseEncoderFile.uri);
  const baseDecoder = pathForNative(baseDecoderFile.uri);

  const wav = new File(Paths.cache, `afterword-${meeting.id}-16k.wav`);
  const languageSampleWav = new File(Paths.cache, `afterword-${meeting.id}-language-sample.wav`);
  let asr: Awaited<ReturnType<typeof createSTT>> | undefined;
  let diarizer: Awaited<ReturnType<typeof createOfflineSpeakerDiarization>> | undefined;
  let languageIdentifier: Awaited<ReturnType<typeof createSpokenLanguageIdentification>> | undefined;
  let readableRecording: Awaited<ReturnType<typeof decryptAudioToCache>> | undefined;
  try {
    readableRecording = await decryptAudioToCache(recording, `afterword-decrypted-process-${meeting.id}-${Date.now()}.m4a`);
    let detectedLanguage: string | undefined;
    // A bounded sample supports short and long clips without decoding the full
    // recording before the recognizer is selected.
    if (language === 'auto' && meeting.duration > 10) {
      await Converter.convertToMonoWav(readableRecording.file.uri, languageSampleWav.uri, 16000, 20);
      try {
        detectedLanguage = Platform.OS === 'android'
          ? await Converter.identifyLanguageFromMonoWav(pathForNative(languageSampleWav.uri), baseEncoder, baseDecoder)
          : await (languageIdentifier = await createSpokenLanguageIdentification({
              whisper: { encoder: baseEncoder, decoder: baseDecoder }, numThreads: 2, provider: 'cpu',
            })).computeFromFile(pathForNative(languageSampleWav.uri));
      } finally {
        await languageIdentifier?.destroy();
        languageIdentifier = undefined;
        if (languageSampleWav.exists) languageSampleWav.delete();
      }
    }
    try {
      await Converter.convertToMonoWav(readableRecording.file.uri, wav.uri, 16000);
    } catch (issue) {
      if (await isOfflineSmokeRequested()) {
        const cause = issue instanceof Error ? issue.message : String(issue);
        throw new Error(`Audio path diagnostic: Expo sees source exists=${readableRecording.file.exists}, size=${readableRecording.file.size}, uri=${readableRecording.file.uri}; ${cause}`);
      }
      throw issue;
    }
    const wavPath = pathForNative(wav.uri);
    // Language ID is unreliable on very short utterances. Keep Adaptive English
    // as the predictable default for clips under ten seconds; Hindi callers can
    // select the explicit Hindi hint on the recording/review flow.
    if (language === 'auto' && meeting.duration <= 10) detectedLanguage = 'en';
    const useHindiModel = language === 'hi' || (language === 'auto' && detectedLanguage === 'hi');
    const useShortEnglishModel = !useHindiModel && meeting.duration <= 10 &&
      (language === 'en' || (language === 'auto' && detectedLanguage === 'en'));
    const selectedEncoderFile = useShortEnglishModel
      ? new File(whisperEnglishRoot, 'base.en-encoder.int8.onnx') : baseEncoderFile;
    const selectedDecoderFile = useShortEnglishModel
      ? new File(whisperEnglishRoot, 'base.en-decoder.int8.onnx') : baseDecoderFile;
    const selectedTokensFile = useShortEnglishModel
      ? new File(whisperEnglishRoot, 'base.en-tokens.txt') : baseTokensFile;
    const useShruti = useHindiModel && await Converter.isShrutiSupported();
    const maxTokensPerSecond = useHindiModel ? 10 : 6;
    if (!useShruti) {
      const selectedModel = await detectSttModel(pathForNative(whisperRoot.uri));
      if (selectedModel.type !== 'whisper' || !selectedEncoderFile.exists || !selectedDecoderFile.exists || !selectedTokensFile.exists) throw new Error(`The bundled ${useShortEnglishModel ? 'short English' : 'multilingual'} speech model is incomplete. Reinstall Afterword or rebuild the offline model pack.`);
      asr = await createSTT({
        featConfig: { sampleRate: 16000, featureDim: 80 },
        decodingMethod: 'greedy_search',
        modelConfig: {
          whisper: {
            encoder: pathForNative(selectedEncoderFile.uri), decoder: pathForNative(selectedDecoderFile.uri),
            language: language === 'en' || (language === 'auto' && detectedLanguage === 'en') ? 'en' : useHindiModel ? 'hi' : '', task: 'transcribe',
            enableSegmentTimestamps: true, enableTokenTimestamps: true,
          },
          tokens: pathForNative(selectedTokensFile.uri), numThreads: 2, provider: 'cpu', modelType: 'whisper',
        } as any,
      });
    }
    const segmentationFile = new File(segmentationRoot, 'model.int8.onnx');
    const embeddingFile = new File(modelRoot, 'afterword-speaker-embedding/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx');
    if (!segmentationFile.exists || !embeddingFile.exists) throw new Error('Speaker model files are missing. Reinstall Afterword or rebuild the offline model pack.');
    diarizer = await createOfflineSpeakerDiarization({
      segmentation: { pyannote: { model: pathForNative(segmentationFile.uri) }, numThreads: 2, provider: 'cpu' },
      embedding: { model: pathForNative(embeddingFile.uri), numThreads: 2, provider: 'cpu' },
      // A roster is a user-provided speaker-count hint, not an identity prediction.
      // Use that count to reduce over-splitting; let clustering infer the count when absent.
      clustering: { numClusters: meeting.participants?.length ? meeting.participants.length : -1, threshold: 0.5 },
      minDurationOn: 0.2, minDurationOff: 0.5,
    });
    const diarization = await diarizer.processFile(wavPath);
    // Decode in overlapping sentence-sized windows, then attribute aligned
    // words to the diarizer. Very long windows can let one speaker's voice and
    // vocabulary contaminate the next turn; very short fragments lose context.
    const overlapSeconds = 2;
    const chunks = useShruti ? [] : await asr!.transcribeFileInChunks(wavPath, {
      windowSeconds: 14,
      overlapSeconds,
      languageCandidates: useHindiModel ? 'hi,en' : detectedLanguage === 'en' || language === 'en' ? 'en' : undefined,
      maxTokensPerSecond,
    });
    let shrutiWindows: ShrutiWindow[] = [];
    const recognizedWords = useShruti
      ? (shrutiWindows = JSON.parse(await Converter.transcribeShruti(pathForNative(shrutiFile.uri), wavPath, 'hi')) as ShrutiWindow[])
        .flatMap((window, index, windows) => window.result.words?.map(word => ({
          text: word.word,
          start: window.start + word.start,
          needsReview: (word.probability ?? 1) < 0.5,
          lower: index === 0 ? 0 : window.start + 1,
          upper: index + 1 < windows.length ? windows[index + 1].start + 1 : meeting.duration + 0.01,
        })).filter(word => word.start >= word.lower && word.start < word.upper).map(({ lower: _lower, upper: _upper, ...word }) => word) ?? [])
        .sort((a, b) => a.start - b.start)
      : wordsFromChunks(chunks, overlapSeconds, maxTokensPerSecond).map(word => ({
        ...word,
        reviewReason: word.needsReview ? 'decoder-limit' as const : undefined,
      }));
    const spokenWords = recognizedWords.map(word => ({
      ...word,
      speaker: speakerAt(word.start, diarization, meeting.participants?.length ?? 0),
    }));
    const turns = turnsFromWords(spokenWords, meeting.id, diarization);
    // If the model didn't return token alignment, retain its decoded text as an
    // untimed review turn instead of discarding recognized speech.
    if (!turns.length) {
      const fallbackRows = useShruti
        ? shrutiWindows.map(window => ({ start: window.start, end: Math.min(meeting.duration, window.start + 30), text: window.result.text }))
        : chunks.map(chunk => ({ start: chunk.start, end: chunk.end, text: chunk.text }));
      const fallback = fallbackRows.filter(chunk => chunk.text.trim()).map((chunk, index) => {
        const text = chunk.text.trim();
        const segment = diarization.find(item => item.start < chunk.end && item.end > chunk.start);
        return {
          id: `${meeting.id}-offline-${index}`,
          start: chunk.start,
          end: chunk.end,
          speaker: segment ? `speaker-${segment.speaker}` : 'unknown',
          text,
          unclearWords: [{ from: 0, to: text.length }],
        } satisfies Turn;
      });
      turns.push(...fallback);
    }
    if (!turns.length) throw new Error('No speech was recognized. The audio is still saved; check microphone quality or choose another language hint.');
    return { turns, summary: offlineSummary(turns), detectedLanguage };
  } finally {
    await diarizer?.destroy();
    await languageIdentifier?.destroy();
    await asr?.destroy();
    readableRecording?.release();
    if (wav.exists) wav.delete();
    if (languageSampleWav.exists) languageSampleWav.delete();
  }
}

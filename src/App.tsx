import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo, ActivityIndicator, Alert, Animated, AppState, BackHandler, Linking, Modal, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View,
} from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { randomUUID } from 'expo-crypto';
import { Asset } from 'expo-asset';
import { getRecordingPermissionsAsync } from 'expo-audio';
import { assertEncryptedAudio, encryptAudioFile, removeDecryptedAudioCache } from './secureAudio';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { EnrollmentBoundary, isDemoBuild } from './EnrollmentBoundary';
import { ActionRow, Detail, type DetailTab, type Jump } from './Detail';
import { actionId, clock, speakerName, type Highlight, type Meeting, type Reference, type TranscriptionLanguage, type Turn } from './model';
import { parseRetentionDays, retentionReviewQueue } from './retention.mjs';
import { buildMeetingSearchIndex, searchMeetings } from './meetingSearch';
import { reconcileActionTracking } from './actionTracking';
import { summarize } from './summarize';
import { createTeamHandoff } from './handoff.mjs';
import { feedback, ReduceMotion, useSystemReduceMotion, useTransition } from './motion';
import { processMeetingOffline, offlineModelStates, watchOfflineModels, downloadOfflineModels, isOfflineSmokeRequested } from './offline';
import { useRecording } from './recording';
import { sample, sampleAudio } from './sample';
import { getLocalProfile, getRetentionDays, getTranscriptionLanguage, isDeviceLockEnabled, listContacts, listMeetings, recoverRecordings, removeAllMeetings, removeMeeting, saveContact, saveLocalProfile, saveMeeting, saveRetentionDays, saveTranscriptionLanguage, setDeviceLockEnabled, type LocalProfile } from './storage';
import { Button, color, Icon, IconButton, s, Sheet, Tag } from './ui';

type Route = { meetingId: string; tab: DetailTab; jump?: Jump };
type Dialog =
  | { type: 'settings' } | { type: 'retention' } | { type: 'profile' } | { type: 'participants' } | { type: 'consent' } | { type: 'share'; meeting: Meeting } | { type: 'title'; meeting: Meeting }
  | { type: 'assignment'; meeting: Meeting; highlight: Highlight }
  | { type: 'turn'; meeting: Meeting; turn: Turn }
  | { type: 'rename'; meeting: Meeting; turn: Turn }
  | { type: 'link'; meeting: Meeting; turn: Turn };

const waveform = [9, 17, 23, 15, 31, 44, 29, 40, 51, 29, 17, 34, 42, 54, 39, 25, 16, 32, 45, 34, 21, 12, 18, 10];

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Try again.';
}

function microphoneStatusLabel(permission: string) {
  if (permission === 'Allowed') return 'Microphone access allowed';
  if (permission === 'Not granted') return 'Microphone permission needed';
  if (permission === 'Blocked in device settings') return 'Microphone blocked in settings';
  if (permission === 'Status unavailable') return 'Microphone status unavailable';
  return 'Checking microphone access';
}

function offlineReadinessLabel(status: string) {
  if (status === 'READY') return 'offline speech ready';
  if (status === 'DOWNLOADING' || status === 'EXTRACTING') return 'offline speech is installing';
  if (status === 'ERROR') return 'offline speech setup needs attention';
  return 'offline speech installs on first use';
}

function englishWordErrorRate(reference: string, hypothesis: string) {
  const words = (value: string) => value.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) ?? [];
  const expected = words(reference);
  const heard = words(hypothesis);
  if (!expected.length) return 1;
  let previous = Array.from({ length: heard.length + 1 }, (_, index) => index);
  for (let i = 1; i <= expected.length; i++) {
    const current = [i, ...Array<number>(heard.length).fill(0)];
    for (let j = 1; j <= heard.length; j++) {
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + (expected[i - 1] === heard[j - 1] ? 0 : 1));
    }
    previous = current;
  }
  return previous[heard.length] / expected.length;
}

function unicodeWordErrorRate(reference: string, hypothesis: string) {
  const words = (value: string) => value.normalize('NFKC').toLocaleLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
  const expected = words(reference);
  const heard = words(hypothesis);
  if (!expected.length) return 1;
  let previous = Array.from({ length: heard.length + 1 }, (_, index) => index);
  for (let i = 1; i <= expected.length; i++) {
    const current = [i, ...Array<number>(heard.length).fill(0)];
    for (let j = 1; j <= heard.length; j++) {
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + (expected[i - 1] === heard[j - 1] ? 0 : 1));
    }
    previous = current;
  }
  return previous[heard.length] / expected.length;
}

export default function App() {
  const reduced = useSystemReduceMotion();
  return <SafeAreaProvider><ReduceMotion.Provider value={reduced}><StatusBar barStyle="dark-content" /><EnrollmentBoundary>{(onWorkActiveChange, accessEnding, identity, renew) => <Workspace onWorkActiveChange={onWorkActiveChange} accessEnding={accessEnding} identity={identity} renew={renew} />}</EnrollmentBoundary></ReduceMotion.Provider></SafeAreaProvider>;
}

function Workspace({ onWorkActiveChange, accessEnding, identity, renew }: {
  onWorkActiveChange: (active: boolean) => void; accessEnding: boolean; identity?: { org: string; member: string };
  renew?: (code: string) => string | undefined;
}) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [ready, setReady] = useState(false);
  const [loadingLibrary, setLoadingLibrary] = useState(true);
  const [renewalCode, setRenewalCode] = useState('');
  const [renewalMessage, setRenewalMessage] = useState('');
  const [retentionDays, setRetentionDays] = useState<number>();
  const [retentionInput, setRetentionInput] = useState('');
  const [reviewNow, setReviewNow] = useState(Date.now);
  const reviewQueue = useMemo(() => retentionReviewQueue(meetings, retentionDays, reviewNow), [meetings, retentionDays, reviewNow]);
  const [profile, setProfile] = useState<LocalProfile>();
  const [deviceLock, setDeviceLock] = useState(false);
  const [unlocked, setUnlocked] = useState(true);
  const [micPermission, setMicPermission] = useState('Checking microphone access');
  const [meetingQuery, setMeetingQuery] = useState('');
  const hasMeetingQuery = Boolean(meetingQuery.trim());
  const meetingIndex = useMemo(() => hasMeetingQuery ? buildMeetingSearchIndex(meetings) : [], [meetings, hasMeetingQuery]);
  const searchResults = useMemo(() => searchMeetings(meetingIndex, meetingQuery), [meetingIndex, meetingQuery]);
  const [home, setHome] = useState<'Meetings' | 'Actions'>('Meetings');
  const [route, setRoute] = useState<Route>();
  const [trail, setTrail] = useState<Route[]>([]);
  const [dialog, setDialog] = useState<Dialog>();
  const [contacts, setContacts] = useState<string[]>([]);
  const [participants, setParticipants] = useState<string[]>([]);
  const [recordingConsentConfirmed, setRecordingConsentConfirmed] = useState(false);
  const [input, setInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [transcriptionLanguage, setTranscriptionLanguage] = useState<TranscriptionLanguage>('auto');
  const [turnText, setTurnText] = useState('');
  const [turnSelection, setTurnSelection] = useState({ start: 0, end: 0 });
  const [reviewRanges, setReviewRanges] = useState<Array<{ from: number; to: number }>>([]);
  const [offlineStates, setOfflineStates] = useState(offlineModelStates);
  const [downloadingModels, setDownloadingModels] = useState(false);
  const [offlineCheck, setOfflineCheck] = useState('');
  const [offlineSampleRunning, setOfflineSampleRunning] = useState(false);
  const [modelLicensesOpen, setModelLicensesOpen] = useState(false);
  const [runOfflineSampleWhenReady, setRunOfflineSampleWhenReady] = useState(false);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState<string>();
  const [cancellationPending, setCancellationPending] = useState(false);
  const [doneOnly, setDoneOnly] = useState(false);
  const [personFilter, setPersonFilter] = useState('All people');
  const [linkMeeting, setLinkMeeting] = useState<string>();
  const [filter, setFilter] = useState('');
  const job = useRef<AbortController | null>(null);
  const generation = useRef(0);
  const offlineSettingsScroll = useRef<ScrollViewInstance | null>(null);
  const recording = useRecording(openMeeting, setError);
  const recordingActions = useRef(recording);
  recordingActions.current = recording;

  async function refreshMicrophonePermission() {
    try {
      const permission = await getRecordingPermissionsAsync();
      setMicPermission(permission.granted ? 'Allowed' : permission.canAskAgain ? 'Not granted' : 'Blocked in device settings');
    } catch {
      setMicPermission('Status unavailable');
    }
  }

  useEffect(() => {
    void refreshMicrophonePermission();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') { void refreshMicrophonePermission(); setReviewNow(Date.now()); }
    });
    const timer = setInterval(() => setReviewNow(Date.now()), 60_000);
    return () => { subscription.remove(); clearInterval(timer); };
  }, []);
  const current = meetings.find(item => item.id === route?.meetingId);
  const capturing = recording.phase !== 'idle';
  useEffect(() => {
    onWorkActiveChange(capturing || recording.busy || !!processing);
  }, [capturing, recording.busy, processing, onWorkActiveChange]);
  useEffect(() => {
    if (accessEnding) setDialog(undefined);
  }, [accessEnding]);
  const captureTransition = useTransition(capturing, 210);
  const bars = capturing ? waveform.map((_, index) => recording.levels[index - (waveform.length - recording.levels.length)] ?? 0) : waveform.map(height => height / 60);

  async function load() {
    setError('');
    setLoadingLibrary(true);
    try {
      const recordingNotice = await recoverRecordings();
      setMeetings(listMeetings());
      setTranscriptionLanguage(getTranscriptionLanguage());
      setRetentionDays(getRetentionDays());
      setContacts(listContacts());
      const existingProfile = getLocalProfile();
      const smokeRequested = await isOfflineSmokeRequested();
      const savedProfile = existingProfile ?? (smokeRequested
        ? { name: 'Offline smoke' }
        : undefined);
      if (!existingProfile && savedProfile) saveLocalProfile(savedProfile);
      const lock = isDeviceLockEnabled();
      setProfile(savedProfile);
      setDeviceLock(lock);
      setUnlocked(!lock);
      setNameInput(savedProfile?.name ?? '');
      setReady(true);
      if (recordingNotice) setError(recordingNotice);
    } catch (issue) {
      setError(errorMessage(issue));
    } finally {
      setLoadingLibrary(false);
    }
  }

  useEffect(() => { void load(); }, []);
  useEffect(() => {
    let active = true;
    void isOfflineSmokeRequested().then(requested => {
      if (active && requested) setRunOfflineSampleWhenReady(true);
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (!ready || !runOfflineSampleWhenReady) return;
    if (!profile || offlineStates.some(item => item.state.status !== 'READY')) return;
    setRunOfflineSampleWhenReady(false);
    setDialog({ type: 'settings' });
    void runOfflineSampleCheck();
  }, [ready, runOfflineSampleWhenReady, profile, offlineStates]);
  useEffect(() => {
    if (!ready || !profile || !runOfflineSampleWhenReady || offlineStates.some(item => item.state.status === 'READY' || item.state.status === 'DOWNLOADING' || item.state.status === 'EXTRACTING')) return;
    void installOfflineModels();
  }, [ready, profile, runOfflineSampleWhenReady, offlineStates]);
  useEffect(() => {
    const unsubscribe = watchOfflineModels(() => setOfflineStates(offlineModelStates()));
    return unsubscribe;
  }, []);
  useEffect(() => {
    const handle = (url: string) => {
      if (url === 'afterword://recording/finish') void recordingActions.current.finish();
      if (url === 'afterword://recording/pause') void recordingActions.current.togglePause();
      if (url === 'afterword://offline-smoke') setRunOfflineSampleWhenReady(true);
    };
    void Linking.getInitialURL().then(url => { if (url) handle(url); });
    const subscription = Linking.addEventListener('url', event => handle(event.url));
    return () => subscription.remove();
  }, []);
  useEffect(() => {
    if (Platform.OS !== 'ios' || recording.phase === 'idle') return;
    const announcements = {
      recording: 'Recording', paused: 'Recording paused', interrupted: 'Recording interrupted', saving: 'Saving recording',
    };
    AccessibilityInfo.announceForAccessibility(announcements[recording.phase]);
  }, [recording.phase]);

  useEffect(() => {
    if (!deviceLock) return;
    const lockWhenBackgrounded = (state: string | null | undefined) => {
      if (state === 'active' || recordingActions.current.isSessionActive()) return;
      setUnlocked(false);
      setRoute(undefined);
      setTrail([]);
      setDialog(undefined);
    };
    lockWhenBackgrounded(AppState.currentState);
    const subscription = AppState.addEventListener('change', lockWhenBackgrounded);
    return () => subscription.remove();
  }, [deviceLock]);

  function mutate(update: (meetings: Meeting[]) => void) {
    try {
      update(listMeetings());
      setMeetings(listMeetings());
      return true;
    } catch (issue) {
      setError(errorMessage(issue));
      return false;
    }
  }

  function patch(meetingId: string, update: (meeting: Meeting) => Meeting) {
    return mutate(items => {
      const item = items.find(entry => entry.id === meetingId);
      if (item) saveMeeting(update(item));
    });
  }

  function openMeeting(meeting: Meeting) {
    setMeetings(listMeetings());
    setTrail([]);
    setRoute({ meetingId: meeting.id, tab: 'Brief' });
    setError('');
  }

  function openTurn(meetingId: string, turnId: string) {
    if (route && route.meetingId !== meetingId) setTrail(previous => [...previous, route]);
    setRoute({ meetingId, tab: 'Chat', jump: { turnId, nonce: ++generation.current } });
    setError('');
  }

  function back() {
    if (trail.length) {
      const previous = trail[trail.length - 1];
      setTrail(trail.slice(0, -1));
      setRoute(previous);
    } else setRoute(undefined);
    setError('');
  }

  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      if (route) { back(); return true; }
      return capturing;
    });
    return () => listener.remove();
  }, [route, trail, capturing]);

  function settings() {
    setDialog({ type: 'settings' });
  }

  function requestRecording() {
    if (accessEnding) return Alert.alert('Institute access', 'Renew enrollment before starting another recording.');
    setError('');
    setRecordingConsentConfirmed(false);
    setDialog({ type: 'consent' });
  }

  function openProfile() {
    setNameInput(profile?.name ?? '');
    setDialog({ type: 'profile' });
    void refreshMicrophonePermission();
  }

  function saveProfile() {
    const value = { name: nameInput.trim().replace(/\s+/g, ' ') };
    if (value.name.length < 2 || value.name.length > 60) return Alert.alert('Profile name', 'Enter a name between 2 and 60 characters.');
    try {
      saveLocalProfile(value);
      setProfile(value);
      setDialog(undefined);
      setError('');
    } catch (issue) { setError(errorMessage(issue)); }
  }

  async function enableDeviceLock() {
    const [hasHardware, enrolled] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(), LocalAuthentication.isEnrolledAsync(),
    ]);
    if (!hasHardware || !enrolled) {
      Alert.alert('Set up device biometrics first', 'Enable Face ID, Touch ID, or fingerprint unlock in your device settings, then try again.');
      return;
    }
    try { setDeviceLockEnabled(true); setDeviceLock(true); setDialog(undefined); }
    catch (issue) { setError(errorMessage(issue)); }
  }

  async function unlockDevice() {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Unlock your Afterword library', cancelLabel: 'Cancel', fallbackLabel: 'Use device passcode',
    });
    if (result.success) { setUnlocked(true); setError(''); }
    else if (result.error === 'not_available' || result.error === 'not_enrolled') {
      setError('Device authentication is unavailable. Turn off the Afterword lock in device settings or set up biometrics.');
    }
  }

  function lockDevice() {
    if (capturing) return Alert.alert('Recording in progress', 'Stop and save the recording before locking Afterword.');
    setRoute(undefined);
    setDialog(undefined);
    setUnlocked(false);
  }

  function openRetention() {
    setRetentionInput(retentionDays?.toString() ?? '');
    setReviewNow(Date.now());
    setDialog({ type: 'retention' });
  }

  function saveRetention() {
    const days = parseRetentionDays(retentionInput);
    if (days === undefined) return Alert.alert('Retention period', 'Enter a whole number from 1 to 3650 days.');
    try {
      saveRetentionDays(days);
      setRetentionDays(days);
      setReviewNow(Date.now());
      setError('');
    } catch (issue) { setError(errorMessage(issue)); }
  }

  function confirmRetentionDeletion(meeting: Meeting) {
    if (capturing || processing || recording.busy || meeting.sample) return;
    Alert.alert('Delete this meeting?', 'This permanently removes its notes and app-managed audio from this device. Shared copies are unaffected.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete meeting', style: 'destructive', onPress: () => {
        if (recordingActions.current.isSessionActive()) return;
        mutate(items => {
          const selected = items.find(item => item.id === meeting.id && !item.sample);
          if (selected && !removeMeeting(selected)) setError('Meeting removed. Audio cleanup is pending and will be retried when Afterword opens.');
        });
      } },
    ]);
  }

  function confirmDeleteAllMeetings() {
    if (capturing || processing) return;
    const count = meetings.filter(meeting => !meeting.sample).length;
    if (!count) return Alert.alert('No saved meetings', 'There are no real meeting records to delete. Your synthetic samples will stay available.');
    Alert.alert('Delete all saved meetings?',
      `This permanently removes ${count} ${count === 1 ? 'meeting' : 'meetings'} and their Afterword recordings from this device. Synthetic samples, your local profile, and participant names will stay. Copies you shared elsewhere are not affected. This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete all meetings', style: 'destructive', onPress: () => {
          try {
            const result = removeAllMeetings();
            setMeetings(listMeetings());
            setRoute(undefined);
            setTrail([]);
            setHome('Meetings');
            setDialog(undefined);
            if (result.pendingAudioCleanup) {
              setError(`Removed ${result.deleted} ${result.deleted === 1 ? 'meeting' : 'meetings'} from the library. Audio cleanup is pending for ${result.pendingAudioCleanup}; Afterword will retry when it opens again.`);
            } else {
              Alert.alert('Meetings deleted', `${result.deleted} ${result.deleted === 1 ? 'meeting was' : 'meetings were'} removed from this device.`);
            }
          } catch (issue) { setError(errorMessage(issue)); }
        } },
      ]);
  }

  function toggleParticipant(name: string) {
    setParticipants(previous => previous.includes(name) ? previous.filter(item => item !== name) : [...previous, name]);
  }

  function addContact() {
    try {
      const name = input.trim().replace(/\s+/g, ' ');
      const updated = saveContact(name);
      const savedName = updated.find(contact => contact.toLocaleLowerCase() === name.toLocaleLowerCase()) ?? name;
      setContacts(updated);
      setParticipants(previous => previous.includes(savedName) ? previous : [...previous, savedName]);
      setInput('');
    } catch (issue) { Alert.alert('Participant', errorMessage(issue)); }
  }

  async function shareMeeting(meeting: Meeting, mode: 'brief' | 'transcript' | 'actions' | 'handoff') {
    if (accessEnding) return Alert.alert('Institute access', 'Renew enrollment before sharing meeting data.');
    if (meeting.recoveredAfterInterruption && !meeting.recoveryReviewedAt) {
      Alert.alert('Review the recovered recording first', 'Listen to the recovered audio and check the transcript before sharing any notes.');
      return;
    }
    const turns = meeting.turns ?? [];
    const highlights = meeting.summary?.highlights ?? [];
    const labels: Record<Highlight['kind'], string> = {
      point: 'Key point', decision: 'Decision', action: 'Follow-up',
      question: 'Open question', risk: 'Risk or concern', disagreement: 'Different view',
    };
    const heading = `Afterword · ${meeting.title}`;
    let lines: string[];
    if (mode === 'handoff') {
      lines = [createTeamHandoff(meeting)];
    } else if (mode === 'transcript') {
      lines = [heading, '', 'Full timestamped transcript', ...turns.map(turn =>
        `[${clock(turn.start)}] ${speakerName(meeting, turn.speaker)}: ${turn.text}`)];
    } else {
      const selected = highlights.filter(item => mode === 'brief' || item.kind === 'action' || item.kind === 'decision');
      const ordered = selected.map(item => ({ item, turn: turns.find(turn => turn.id === item.turnIds[0]) }))
        .filter((entry): entry is { item: Highlight; turn: Turn } => !!entry.turn)
        .sort((a, b) => a.turn.start - b.turn.start);
      lines = [heading, '', mode === 'brief' ? 'Minute-by-minute brief' : 'Decisions and follow-ups',
        meeting.summary?.topic ? `Topic: ${meeting.summary.topic}` : '', '',
        ...ordered.map(({ item, turn }) => `[${clock(Math.floor(turn.start / 60) * 60)}] ${labels[item.kind]} · From ${speakerName(meeting, turn.speaker)} · ${clock(turn.start)}${item.kind === 'action' && meeting.actionOwners?.[actionId(item)] ? ' · For ' + meeting.actionOwners[actionId(item)] : item.kind === 'action' ? ' · Unassigned' : ''}\n${item.text}`),
        '', 'Source-linked brief. Check the transcript for full wording and confirm speaker labels.'];
    }
    const message = lines.filter((line, index) => line || (index > 0 && lines[index - 1])).join('\n');
    const safeTitle = meeting.title.replace(/[^a-z0-9-_]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'meeting';
    const filename = `Afterword-${safeTitle}-${mode}.txt`;
    const exportFile = new File(Paths.cache, filename);
    try {
      await exportFile.write(message);
      await Sharing.shareAsync(exportFile.uri, {
        mimeType: 'text/plain', UTI: 'public.plain-text', dialogTitle: `Share ${safeTitle}`,
      });
      setDialog(undefined);
    } catch { setError('The share sheet could not open. Your original meeting is unchanged.'); }
    finally { if (exportFile.exists) exportFile.delete(); }
  }

  async function process(meeting: Meeting) {
    if (accessEnding) return Alert.alert('Institute access', 'Renew enrollment before processing another meeting.');
    if (job.current) return;
    setError('');
    const confirmed = await new Promise<boolean>(resolve => Alert.alert(
      'Process recording?', 'Your audio stays on this phone. First use installs the bundled offline speech pack; no server or model download is needed. Hindi mode writes Hindi in Devanagari, with English words kept in Latin letters. Language: ' + ({ auto: 'Adaptive · Hindi + English', en: 'English only', hi: 'Hindi + English · Roman' } as const)[transcriptionLanguage] + '.',
      [{ text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
        { text: 'Continue on device', onPress: () => resolve(true) }],
      { cancelable: true, onDismiss: () => resolve(false) },
    ));
    if (!confirmed || job.current) return;
    const controller = new AbortController();
    job.current = controller;
    setCancellationPending(false);
    const timeout = setTimeout(() => {
      setCancellationPending(true);
      controller.abort('timeout');
    }, 45 * 60_000);
    setProcessing(meeting.id);
    try {
      const result = await processMeetingOffline(meeting, transcriptionLanguage, controller.signal);
      if (!controller.signal.aborted) patch(meeting.id, old => ({ ...old, ...result,
        completed: [], actionOwners: undefined, closeout: undefined }));
    } catch (issue) {
      if (!controller.signal.aborted) setError(errorMessage(issue));
      else if (controller.signal.reason === 'timeout') setError('Processing timed out. Your audio is still saved.');
      else setError('Processing stopped. Your recording is still saved.');
    } finally {
      clearTimeout(timeout);
      job.current = null;
      setProcessing(undefined);
      setCancellationPending(false);
    }
  }

  function cancelProcessing() {
    if (!job.current || job.current.signal.aborted) return;
    setCancellationPending(true);
    job.current.abort('user');
  }

  async function installOfflineModels() {
    if (downloadingModels) return;
    setDownloadingModels(true);
    setError('');
    try { await downloadOfflineModels(); setOfflineStates(offlineModelStates()); }
    catch (issue) { setError(errorMessage(issue)); }
    finally { setDownloadingModels(false); }
  }

  async function runOfflineSampleCheck() {
    if (offlineSampleRunning) return;
    setOfflineSampleRunning(true);
    const outputs: string[] = [];
    const targets: File[] = [];
    let currentStage = 'Preparing synthetic speech checks';
    const smokeResult = new File(Paths.cache, 'afterword-offline-smoke-result.txt');
    if (smokeResult.exists) smokeResult.delete();
    type SmokeCheck = {
      title: string; asset?: number; sourceFile?: File; duration: number; participants: string[];
      language: TranscriptionLanguage; reference: string; allowWindowTiming?: boolean; errorThreshold?: number;
    };
    const checks: SmokeCheck[] = [
      { title: 'Two-speaker English meeting · Adaptive', asset: sampleAudio['sample-pilot'], duration: 86, participants: ['Maya', 'Jordan'], language: 'auto' as const, reference: sample.turns?.map(turn => turn.text).join(' ') ?? '' },
      { title: 'Short English clip', asset: sampleAudio['test-short-english'], duration: 8, participants: ['Maya'], language: 'auto' as const, reference: 'we need to set the meeting date and send the report' },
    ];
    const shrutiHindiFixture = new File(Paths.document, 'afterword-shruti-hi-smoke.wav');
    if ((Platform.OS === 'ios' || Platform.OS === 'android') && shrutiHindiFixture.exists) {
      checks.push({
        title: Platform.OS === 'ios' ? 'Shruti Hindi · Sherpa ONNX' : 'Shruti Hindi · Cactus',
        sourceFile: shrutiHindiFixture,
        duration: 12.24,
        participants: ['Narrator'],
        language: 'hi',
        reference: 'मेजरकेन खाना भूमध्य सागर में समान क्षेत्रों की तरह रोटी सब्जियों और मांस विशेष रूप से सूअर का मांस पर आधारित है और जैतून के तेल का उपयोग करता है।',
        allowWindowTiming: true,
        errorThreshold: 0.35,
      });
    }
    try {
      for (const [index, check] of checks.entries()) {
        const sourceName = check.sourceFile?.name ?? `meeting-test-${Date.now()}-${index}.m4a`;
        const filename = `meeting-test-${Date.now()}-${index}.m4a.enc`;
        const target = check.sourceFile ?? new File(Paths.document, sourceName);
        const encryptedTarget = new File(Paths.document, filename);
        targets.push(target, encryptedTarget);
        if (!check.sourceFile) {
          currentStage = `Copying synthetic ${check.title.toLowerCase()}`;
          setOfflineCheck(`${currentStage}…`);
          if (!check.asset) throw new Error('Bundled synthetic speech is unavailable.');
          const asset = Asset.fromModule(check.asset);
          await asset.downloadAsync();
          if (!asset.localUri) throw new Error('Bundled synthetic speech is unavailable.');
          await new File(asset.localUri).copy(target);
        }
        currentStage = `Encrypting synthetic ${check.title.toLowerCase()}`;
        await encryptAudioFile(target, encryptedTarget);
        currentStage = `Verifying encrypted ${check.title.toLowerCase()}`;
        await assertEncryptedAudio(encryptedTarget);
        target.delete();
        currentStage = `Transcribing encrypted synthetic ${check.title.toLowerCase()}`;
        setOfflineCheck(`${currentStage} on this device…`);
        const participants = check.participants;
        const result = await processMeetingOffline({ id: `offline-check-${Date.now()}-${index}`, title: check.title, createdAt: Date.now(), duration: check.duration, filename, participants, speakerNames: {}, completed: [], references: [] }, check.language);
        const speakers = new Set(result.turns.map(turn => turn.speaker).filter(speaker => speaker !== 'unknown'));
        const timedWords = result.turns.reduce((sum, turn) => sum + (turn.words?.length ?? 0), 0);
        if (timedWords === 0 && !check.allowWindowTiming) throw new Error(`${check.title} completed without aligned word timings. Keep the recording and review the transcript manually.`);
        if (check.allowWindowTiming && result.turns.some(turn => turn.end <= turn.start)) throw new Error(`${check.title} returned a transcript window without a valid audio time range.`);
        const errorRate = check.language === 'hi'
          ? unicodeWordErrorRate(check.reference, result.turns.map(turn => turn.text).join(' '))
          : englishWordErrorRate(check.reference, result.turns.map(turn => turn.text).join(' '));
        const errorThreshold = check.errorThreshold ?? 0.25;
        if (errorRate > errorThreshold) throw new Error(`${check.title} exceeded the ${Math.round(errorThreshold * 100)}% word-error smoke threshold (${Math.round(errorRate * 100)}%). Heard: ${result.turns.map(turn => turn.text).join(' ') || 'no words'}.`);
        if (check.title.startsWith('Two-speaker English meeting') && speakers.size !== 2) throw new Error(`The two-person roster produced ${speakers.size} known speaker labels (${[...speakers].join(', ') || 'none'}). Heard: ${result.turns.map(turn => `${turn.speaker}: ${turn.text}`).join(' | ')}. Keep the recording and review speaker labels manually.`);
        if (check.language === 'auto' && check.duration >= 20) {
          if (result.detectedLanguage !== 'en') throw new Error(`${check.title} expected Adaptive language identification to return en, received ${result.detectedLanguage || 'no result'}.`);
          outputs.push(`Adaptive language identification · ${result.detectedLanguage}`);
        }
        outputs.push(`${check.title} · WER ${Math.round(errorRate * 100)}% · ${speakers.size} ${speakers.size === 1 ? 'speaker' : 'speakers'} · ${timedWords ? `${timedWords} timed words` : `${result.turns.length} timed windows`}`);
      }
      const abandonedPartial = new File(Paths.document, `meeting-${randomUUID()}.m4a.enc.partial`);
      targets.push(abandonedPartial);
      await abandonedPartial.write('AFWA-interrupted-encryption');
      await recoverRecordings();
      if (abandonedPartial.exists) throw new Error('Startup recovery left an abandoned encrypted partial in the meeting library.');
      outputs.push('Abandoned encrypted partial recovery · passed');
      const deletionId = randomUUID();
      const neighborId = deletionId.slice(0, -1) + (deletionId.endsWith('0') ? '1' : '0');
      const deletionMeeting: Meeting = {
        id: deletionId, title: 'Synthetic cache deletion check', createdAt: Date.now(), duration: 1,
        filename: `meeting-${deletionId}.m4a.enc`, speakerNames: {}, completed: [], references: [],
      };
      const deletionAudio = [new File(Paths.document, deletionMeeting.filename!), new File(Paths.document, `meeting-${deletionId}.m4a`)];
      const decryptedCopies = [
        new File(Paths.cache, `afterword-decrypted-${deletionId}-playback.m4a`),
        new File(Paths.cache, `afterword-decrypted-process-${deletionId}-job.m4a`),
        new File(Paths.cache, `afterword-decrypted-upload-${deletionId}-job.m4a`),
      ];
      const unrelatedCopy = new File(Paths.cache, `afterword-decrypted-process-${neighborId}-neighbor-job.m4a`);
      targets.push(...deletionAudio, ...decryptedCopies, unrelatedCopy);
      for (const file of [...deletionAudio, ...decryptedCopies, unrelatedCopy]) await file.write('synthetic deletion fixture');
      saveMeeting(deletionMeeting);
      removeMeeting(deletionMeeting);
      if (deletionAudio.some(file => file.exists) || decryptedCopies.some(file => file.exists) ||
          listMeetings().some(meeting => meeting.id === deletionId) || !unrelatedCopy.exists) {
        throw new Error('Deleting a meeting did not remove its audio, transcript record, and decrypted cache copies safely.');
      }
      outputs.push('Meeting deletion removes playback/transcription/upload cache copies · passed');
      outputs.push('Encrypted audio integrity and decrypt round-trip · passed');
      const checkSummaries = outputs.filter(line => checks.some(check => line.startsWith(`${check.title} ·`)) || line.startsWith('Adaptive language identification ·'));
      outputs.push(`CHECK COMPLETE · ${checkSummaries.join(' | ')}`);
      await smokeResult.write(`PASS\n${outputs.join('\n')}`);
      setOfflineCheck(outputs.join('\n'));
      setTimeout(() => offlineSettingsScroll.current?.scrollToEnd({ animated: false }), 100);
      console.log(`[AFTERWORD_OFFLINE_SMOKE_COMPLETE] ${checkSummaries.join(' | ')} | ${outputs.slice(-3).join(' | ')}`);
    } catch (issue) {
      const message = `${currentStage} failed: ${errorMessage(issue)}`;
      try { await smokeResult.write(`FAIL\n${message}\n${outputs.join('\n')}`); } catch { /* The visible error remains available on screen. */ }
      console.error(`[AFTERWORD_OFFLINE_SMOKE_ERROR] ${message}\n${outputs.join('\n')}`);
      setOfflineCheck(message);
    } finally {
      for (const target of targets) if (target.exists) target.delete();
      setOfflineSampleRunning(false);
    }
  }

  function invalidateRelatedActionReviews(sourceMeetingId: string, key: string) {
    const relatedKey = JSON.stringify([sourceMeetingId, key]);
    mutate(items => {
      for (const item of items) {
        if (item.id === sourceMeetingId || !item.closeout?.reviewedRelatedActionIds.includes(relatedKey)) continue;
        saveMeeting({ ...item, closeout: {
          ...item.closeout,
          reviewedRelatedActionIds: item.closeout.reviewedRelatedActionIds.filter(value => value !== relatedKey),
        } });
      }
    });
  }

  function toggleAction(meeting: Meeting, item: Highlight) {
    const key = actionId(item);
    if (patch(meeting.id, old => ({ ...old, completed: old.completed.includes(key)
      ? old.completed.filter(value => value !== key) : [...old.completed, key] }))) {
      invalidateRelatedActionReviews(meeting.id, key);
      feedback.selection();
    }
  }

  function markRecoveryReviewed(meeting: Meeting) {
    if (meeting.recoveredAfterInterruption && !meeting.recoveryReviewedAt) {
      patch(meeting.id, old => ({ ...old, recoveryReviewedAt: Date.now() }));
    }
  }

  function toggleBriefReview(meeting: Meeting) {
    if (meeting.sample) return;
    if (patch(meeting.id, old => ({ ...old, closeout: {
      briefReviewed: !old.closeout?.briefReviewed,
      confirmedActionIds: old.closeout?.confirmedActionIds ?? [],
      reviewedRelatedActionIds: old.closeout?.reviewedRelatedActionIds ?? [],
    } }))) feedback.selection();
  }

  function toggleActionReview(meeting: Meeting, item: Highlight) {
    if (meeting.sample) return;
    const key = actionId(item);
    if (patch(meeting.id, old => {
      const confirmedActionIds = old.closeout?.confirmedActionIds ?? [];
      return { ...old, closeout: {
        briefReviewed: !!old.closeout?.briefReviewed,
        confirmedActionIds: confirmedActionIds.includes(key)
          ? confirmedActionIds.filter(value => value !== key)
          : [...confirmedActionIds, key],
        reviewedRelatedActionIds: old.closeout?.reviewedRelatedActionIds ?? [],
      } };
    })) feedback.selection();
  }

  function toggleRelatedActionReview(currentMeeting: Meeting, targetMeeting: Meeting, item: Highlight) {
    if (currentMeeting.sample) return;
    const key = JSON.stringify([targetMeeting.id, actionId(item)]);
    if (patch(currentMeeting.id, old => {
      const reviewedRelatedActionIds = old.closeout?.reviewedRelatedActionIds ?? [];
      return { ...old, closeout: {
        briefReviewed: !!old.closeout?.briefReviewed,
        confirmedActionIds: old.closeout?.confirmedActionIds ?? [],
        reviewedRelatedActionIds: reviewedRelatedActionIds.includes(key)
          ? reviewedRelatedActionIds.filter(value => value !== key)
          : [...reviewedRelatedActionIds, key],
      } };
    })) feedback.selection();
  }

  function assignAction(meeting: Meeting, item: Highlight) {
    setDialog({ type: 'assignment', meeting, highlight: item });
  }

  async function draftAssignmentEmail(meeting: Meeting, item: Highlight, owner: string) {
    const subject = encodeURIComponent('Meeting follow-up: ' + meeting.title);
    const body = encodeURIComponent(`Hi ${owner},\n\nYou have a follow-up from ${meeting.title}:\n\n${item.text}\n\nPlease confirm the due date if it was not agreed in the meeting.`);
    try {
      await Linking.openURL(`mailto:?subject=${subject}&body=${body}`);
    } catch {
      Alert.alert('Email app unavailable', 'Set up your institute email on this phone to open the draft.');
    }
  }

  function saveActionOwner(meeting: Meeting, item: Highlight, owner?: string) {
    const key = actionId(item);
    if (patch(meeting.id, old => {
      const actionOwners = { ...old.actionOwners };
      if (owner) actionOwners[key] = owner;
      else delete actionOwners[key];
      return { ...old, actionOwners, closeout: old.closeout && {
        ...old.closeout,
        confirmedActionIds: old.closeout.confirmedActionIds.filter(value => value !== key),
      } };
    })) {
      invalidateRelatedActionReviews(meeting.id, key);
      setDialog(undefined);
    }
  }

  function editMeeting(meeting: Meeting) {
    setInput(meeting.title);
    setDialog({ type: 'title', meeting });
  }

  function applyLink(source: Meeting, turn: Turn, target: Meeting, targetTurn: Turn) {
    if (patch(source.id, old => ({
      ...old, closeout: undefined, references: [...old.references.filter(item => item.sourceTurn !== turn.id ||
        item.meetingId !== target.id || item.turnId !== targetTurn.id),
      { sourceTurn: turn.id, meetingId: target.id, turnId: targetTurn.id }],
    }))) setDialog(undefined);
  }

  function unlink(meeting: Meeting, reference: Reference) {
    patch(meeting.id, old => ({ ...old, closeout: undefined, references: old.references.filter(item => item.sourceTurn !== reference.sourceTurn ||
      item.meetingId !== reference.meetingId || item.turnId !== reference.turnId) }));
  }

  const actions = meetings.flatMap(meeting => (meeting.summary?.highlights ?? []).filter(item => item.kind === 'action')
    .map(item => ({ meeting, item, complete: meeting.completed.includes(actionId(item)) })));
  const openCount = actions.filter(item => !item.complete && !item.meeting.sample).length;
  const people = [...new Set(meetings.flatMap(meeting => [
    ...(meeting.participants ?? []), ...Object.values(meeting.speakerNames),
  ]))].sort((a, b) => a.localeCompare(b));
  const peopleWithActions = people.filter(person => actions.some(item => item.meeting.actionOwners?.[actionId(item.item)] === person));
  const filteredActions = actions.filter(item => item.complete === doneOnly && (personFilter === 'All people' ||
    (personFilter === 'Unassigned' ? !item.meeting.actionOwners?.[actionId(item.item)] : item.meeting.actionOwners?.[actionId(item.item)] === personFilter)));
  const actualCount = meetings.filter(item => !item.sample).length;
  const selectedLinkMeeting = meetings.find(item => item.id === linkMeeting);
  const earlierMeetings = dialog?.type === 'link' ? meetings.filter(item => item.turns?.length &&
    (item.id === dialog.meeting.id || item.createdAt < dialog.meeting.createdAt)) : [];
  const matchingTurns = dialog?.type === 'link' ? (selectedLinkMeeting?.turns ?? []).filter(turn =>
    (selectedLinkMeeting?.id !== dialog.meeting.id || turn.start < dialog.turn.start) &&
    (!filter.trim() || (turn.text + ' ' + clock(turn.start)).toLowerCase().includes(filter.toLowerCase().trim()))) : [];

  return <SafeAreaView style={s.body}>
    <Modal visible={accessEnding && !dialog} animationType="none" presentationStyle="fullScreen" onRequestClose={() => {}}>
      <SafeAreaView style={s.body} accessibilityViewIsModal>
        <View style={[s.content, { flex: 1, justifyContent: 'center' }]}>
          <Text accessibilityRole="header" style={s.title}>Institute access expired</Text>
          <Text style={s.muted}>Finish the active work to protect your saved data. The library will lock when it finishes.</Text>
          {!!error && <Text accessibilityRole="alert" style={[s.bodyText, { color: color.red }]}>{error}</Text>}
          {capturing && <Button label={recording.busy ? 'Saving recording…' : 'Stop & save recording'} variant="danger"
            disabled={recording.busy} action={() => void recording.finish()} />}
          {!!processing && <Button label={cancellationPending ? 'Cancelling processing…' : 'Cancel processing'} variant="outline"
            disabled={cancellationPending} action={cancelProcessing} />}
        </View>
      </SafeAreaView>
    </Modal>
    {error ? <View accessibilityRole="alert" accessibilityLiveRegion="assertive" style={styles.error}>
      <Text style={[s.bodyText, s.fill, { color: color.red }]}>{error}</Text>
      <IconButton icon="close" label="Dismiss message" action={() => setError('')} />
    </View> : null}
    {accessEnding && <View accessibilityRole="alert" style={styles.error}>
      <Text style={[s.bodyText, s.fill, { color: color.red }]}>Institute access needs renewal. Finish saving your current work, then request a new enrollment code.</Text>
    </View>}
    {!ready ? <View style={s.content}><Text style={s.sectionTitle}>Meeting library</Text>
      {loadingLibrary ? <><ActivityIndicator color={color.purple} /><Text style={s.muted}>Checking and protecting saved recordings on this device…</Text></> :
        <Button label="Retry" action={() => void load()} />}</View> : !profile ? <ScrollView contentContainerStyle={[s.content, { flexGrow: 1, justifyContent: 'center' }]}>
        <View style={styles.brand}><Icon name="pulse" size={24} tint={color.lavender} /></View>
        <Text accessibilityRole="header" style={s.title}>Set up this device</Text>
        <Text style={s.muted}>Create a local profile name for this phone. It is not an online account and does not sync to other people.</Text>
        <View style={s.field}><Text style={s.fieldLabel}>Your name</Text><TextInput style={s.input} accessibilityLabel="Your name" autoComplete="name" value={nameInput} onChangeText={setNameInput} placeholder="Name" /></View>
        <Button label="Create local profile" disabled={nameInput.trim().length < 2} action={saveProfile} />
        <Text style={s.small}>Transcription runs on this phone. Audio and notes stay here unless you explicitly share selected text.</Text>
      </ScrollView> : deviceLock && !unlocked ? <View style={[s.content, { flex: 1, justifyContent: 'center' }]}>
        <View style={styles.brand}><Icon name="lock-closed-outline" size={23} tint={color.lavender} /></View>
        <Text accessibilityRole="header" style={s.title}>Welcome back, {profile.name.split(' ')[0]}</Text>
        <Text style={s.muted}>Unlock with the biometrics enabled on this device to open your local meeting library.</Text>
        <Button label="Unlock Afterword" icon="finger-print-outline" action={() => void unlockDevice()} />
        <Button label="Device settings" icon="settings-outline" variant="outline" action={() => void Linking.openSettings()} />
      </View> : current && route ?
      <Detail key={current.id} meeting={current} meetings={meetings} tab={route.tab} jump={route.jump}
        setTab={tab => setRoute({ meetingId: current.id, tab })} goBack={back} edit={() => editMeeting(current)}
        share={() => setDialog({ type: 'share', meeting: current })}
        processing={processing === current.id} cancellationPending={cancellationPending}
        process={() => void process(current)} cancel={cancelProcessing}
        toggleAction={item => toggleAction(current, item)}
        assignAction={item => assignAction(current, item)}
        toggleBriefReview={() => toggleBriefReview(current)}
        markRecoveryReviewed={() => markRecoveryReviewed(current)}
        toggleActionReview={item => toggleActionReview(current, item)}
        toggleRelatedActionReview={(target, item) => toggleRelatedActionReview(current, target, item)}
        editTurn={turn => { setTurnText(turn.text); setTurnSelection({ start: 0, end: 0 }); setReviewRanges(turn.unclearWords ?? []); setDialog({ type: 'turn', meeting: current, turn }); }}
        openTurn={openTurn} removeLink={reference => unlink(current, reference)} onError={setError} /> :
      <>
        <ScrollView style={s.fill} contentContainerStyle={s.content}>
          <View style={[s.row, styles.brandRow]}>
            <View style={[s.inline, styles.brandLockup]}><View style={styles.brand}><Icon name="pulse" size={24} tint={color.lavender} /></View>
              <Text style={styles.brandText}>Afterword</Text></View>
            {!capturing && <View style={s.inline}>
              <IconButton icon="person-circle-outline" label="Profile and privacy settings" action={openProfile} />
              <IconButton icon="download-outline" label="Speech and offline model settings" action={settings} />
            </View>}
          </View>
          <View style={{ gap: 6, paddingTop: 5 }}>
            <Text accessibilityRole="header" style={s.title}>{home === 'Meetings' ? 'Meeting desk' : 'Follow-ups'}</Text>
            {isDemoBuild && <Text style={s.small}>Demo build · synthetic data only</Text>}
            <Text style={s.muted}>{home === 'Meetings' ? 'Record a meeting and come back to what matters.' : 'See what needs attention and what’s already done.'}</Text>
          </View>
          {(home === 'Meetings' || capturing) && <View style={styles.hero}>
            <View style={s.row}>
              <View style={styles.heroLabel}><View style={[styles.dot, capturing && { backgroundColor: '#FF819A' }]} />
                <Text accessibilityLiveRegion="polite" style={styles.heroStatus}>{({
                  idle: microphoneStatusLabel(micPermission), recording: 'Recording', paused: 'Paused', interrupted: 'Interrupted', saving: 'Save pending',
                })[recording.phase]}</Text></View>
              {capturing && <Text accessibilityLabel={'Elapsed ' + clock(recording.seconds)} style={styles.timer}>{clock(recording.seconds)}</Text>}
            </View>
            <Animated.View style={[styles.wave, { transform: [{ scaleY: captureTransition.interpolate({ inputRange: [0, 1], outputRange: [0.87, 1] }) }] }]} accessible={false}>
              {bars.map((level, i) => <View key={i}
                style={[styles.bar, { height: 5 + level * 46,
                  backgroundColor: i % 3 === 0 ? '#D1BFFF' : '#9F83E5', opacity: i < 3 || i > 20 ? 0.45 : 0.9 }]} />)}
            </Animated.View>
            {!capturing && <Text style={styles.heroNote}>Up to 60 minutes · saved on this device · {offlineReadinessLabel(offlineStates[0]?.state.status ?? 'MISSING')}</Text>}
            {capturing && recording.foregroundOnly && <Text accessibilityLiveRegion="polite" style={styles.heroNote}>
              Keep Afterword open. Recording pauses when you leave the app.
            </Text>}
            {capturing ? <View style={s.inline}>
              {(recording.phase === 'recording' || recording.phase === 'paused') && <View style={s.fill}>
                <Button label={recording.phase === 'paused' ? 'Resume' : 'Pause'} icon={recording.phase === 'paused' ? 'play' : 'pause'}
                  variant="light" disabled={recording.busy} action={() => void recording.togglePause()} /></View>}
              <View style={s.fill}><Button label={recording.phase === 'saving' ? 'Retry save' : 'Stop & save'} icon="stop"
                variant="danger" disabled={recording.busy} action={() => void recording.finish()} /></View>
            </View> : <>
              <Button label="Start recording" icon="mic" variant="light"
                disabled={recording.busy} action={requestRecording} />
              <Button label={participants.length ? `Participants · ${participants.length}` : 'Add participants'}
                icon="people-outline" variant="outline" action={() => { setInput(''); setDialog({ type: 'participants' }); }} />
            </>}
          </View>}
          {home === 'Meetings' && <>
            {reviewQueue.length > 0 && !capturing && <Pressable style={[s.card, s.row]} onPress={openRetention} accessibilityRole="button">
              <View style={s.fill}><Text style={s.fieldLabel}>Retention review</Text>
                <Text style={s.muted}>{reviewQueue.length} {reviewQueue.length === 1 ? 'meeting is' : 'meetings are'} due for review on this device.</Text></View>
              <Icon name="chevron-forward" tint={color.purple} />
            </Pressable>}
            {openCount > 0 && <Pressable style={[s.card, s.row]} onPress={() => setHome('Actions')} accessibilityRole="button">
              <View style={[s.inline, s.fill]}><Icon name="checkbox-outline" tint={color.purple} /><Text style={s.bodyText}>{openCount} open {openCount === 1 ? 'action' : 'actions'}</Text></View>
              <Icon name="chevron-forward" size={18} tint={color.purple} />
            </Pressable>}
            <View style={s.row}><Text accessibilityRole="header" style={s.sectionTitle}>Your meetings</Text>
              <Text style={s.small}>{actualCount} {actualCount === 1 ? 'recording' : 'recordings'}</Text></View>
            <View style={s.inline}>
              <TextInput accessibilityLabel="Search meetings" placeholder="Search meetings, people or words"
                placeholderTextColor={color.muted} value={meetingQuery} onChangeText={setMeetingQuery}
                autoCorrect={false} style={[s.input, s.fill]} />
              {hasMeetingQuery && <Button label="Clear" variant="outline" action={() => setMeetingQuery('')} />}
            </View>
            {hasMeetingQuery ? <>
              <Text accessibilityLiveRegion="polite" style={s.small}>{searchResults.length} {searchResults.length === 1 ? 'meeting' : 'meetings'} found on this device</Text>
              {!searchResults.length && <View style={s.card}><Text style={s.muted}>No matches. Try a name, title or a shorter phrase.</Text></View>}
              {searchResults.map(({ meeting, excerpt, turnId }) => <View key={meeting.id} style={s.card}>
                <View style={s.row}><Text style={[styles.meetingTitle, s.fill]}>{meeting.title}</Text>{meeting.sample && <Tag>Sample</Tag>}</View>
                {excerpt && <Text style={s.bodyText}>{excerpt}</Text>}
                <Button label={turnId ? 'Open matching moment' : 'Open meeting'} variant="outline"
                  disabled={capturing || recording.busy} action={() => turnId ? openTurn(meeting.id, turnId) : openMeeting(meeting)} />
              </View>)}
            </> : <>
            {!actualCount && <Text style={s.small}>New recordings will appear here. They stay on this device.</Text>}
            {meetings.filter(meeting => !meeting.sample).map(meeting => <Pressable key={meeting.id} accessibilityRole="button"
              disabled={capturing || recording.busy} onPress={() => openMeeting(meeting)} style={({ pressed }) => [s.card, styles.meeting,
                (pressed || capturing || recording.busy) && { opacity: 0.61 }]}>
              <View style={styles.meetingIcon}><Icon name="mic-outline" tint={color.purple} /></View>
              <View style={[s.fill, { gap: 4 }]}>
                <View style={s.row}><Text style={[styles.meetingTitle, s.fill]}>{meeting.title}</Text>{meeting.recoveredAfterInterruption && <Tag>Review recovery</Tag>}</View>
                <Text style={s.small}>{new Date(meeting.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  {' · ' + clock(meeting.duration)}{processing === meeting.id ? ' · Processing' : meeting.turns === undefined ? ' · Audio saved' : ' · Brief ready'}</Text>
              </View>
              <Icon name="chevron-forward" size={17} tint={color.muted} />
            </Pressable>)}
            {meetings.some(meeting => meeting.sample) && <>
              <View style={s.row}><Text accessibilityRole="header" style={s.sectionTitle}>Try a sample</Text>
                <Text style={s.small}>Synthetic demos</Text></View>
              <Text style={s.small}>Explore a sample brief, transcript and follow-ups before recording.</Text>
              {meetings.filter(meeting => meeting.sample).map(meeting => <Pressable key={meeting.id} accessibilityRole="button"
                disabled={capturing || recording.busy} onPress={() => openMeeting(meeting)} style={({ pressed }) => [s.card, styles.meeting,
                  (pressed || capturing || recording.busy) && { opacity: 0.61 }]}>
                <View style={styles.meetingIcon}><Icon name="document-text-outline" tint={color.purple} /></View>
                <View style={[s.fill, { gap: 4 }]}>
                  <Text style={styles.meetingTitle}>{meeting.title}</Text>
                  <Text style={s.small}>Sample meeting{' · ' + clock(meeting.duration)}</Text>
                </View>
                <Icon name="chevron-forward" size={17} tint={color.muted} />
              </Pressable>)}
            </>}
            </>}
          </>}
          {home === 'Actions' && <>
            <Text style={s.small}>Choose a person to see their follow-ups. Unclear ownership stays unassigned until you choose.</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7 }}>
              {['All people', ...peopleWithActions, 'Unassigned'].map(person => <Button key={person}
                label={person} variant={personFilter === person ? 'primary' : 'outline'} action={() => setPersonFilter(person)} />)}
            </ScrollView>
            <View style={s.inline}>
              <Button label={'Open · ' + actions.filter(item => !item.complete).length} variant={doneOnly ? 'outline' : 'primary'} action={() => setDoneOnly(false)} />
              <Button label={'Done · ' + actions.filter(item => item.complete).length} variant={doneOnly ? 'primary' : 'outline'} action={() => setDoneOnly(true)} />
            </View>
            {!filteredActions.length && <View style={s.card}><Text style={s.muted}>{doneOnly ? 'No completed actions yet.' : 'No open actions.'}</Text></View>}
            {filteredActions.map(({ meeting, item }) => <View key={meeting.id + actionId(item)} style={s.card}>
              <View style={s.row}><Text style={[s.small, s.fill]}>{meeting.title}</Text>{meeting.sample && <Tag>Sample</Tag>}</View>
              <ActionRow meeting={meeting} highlight={item} toggle={() => toggleAction(meeting, item)}
                open={() => { if (!capturing && !recording.busy) openTurn(meeting.id, item.turnIds[0]); }}
                assign={() => assignAction(meeting, item)} />
            </View>)}
          </>}
        </ScrollView>
        <View accessibilityRole="tablist" style={styles.navigation}>
          {(['Meetings', 'Actions'] as const).map(item => <Pressable key={item} accessibilityRole="tab"
            accessibilityState={{ selected: item === home }} onPress={() => setHome(item)} style={styles.navItem}>
            <Icon name={item === 'Meetings' ? 'albums-outline' : 'checkbox-outline'}
              tint={item === home ? color.purple : color.muted} />
            <Text style={[s.link, item !== home && { color: color.muted }]}>{item === 'Actions' ? 'Follow-ups' : item}</Text>
          </Pressable>)}
        </View>
      </>}
    {dialog && <Sheet close={() => setDialog(undefined)} title={({
      settings: 'Speech & processing', retention: 'Retention review', profile: 'Profile & privacy', participants: 'People in this meeting', consent: 'Before you record', share: 'Share meeting', title: 'Meeting options', turn: 'Transcript turn',
      assignment: 'Assign follow-up',
      rename: 'Rename speaker', link: 'Link an earlier moment',
    })[dialog.type]}>
      <View style={{ flexShrink: 1 }}>
        <ScrollView ref={offlineSettingsScroll} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 10, paddingBottom: 4 }}>
        {dialog.type === 'settings' && <>
          <View style={s.card}>
            <Text style={s.fieldLabel}>Transcript language</Text>
            <Text style={s.muted}>Adaptive mode checks up to 20 seconds near the start of each recording, then chooses a recognizer for the full meeting. Hindi appears in Devanagari and English words in Latin script. Fast language changes later may be missed. Choose English only for English-dominant meetings. This setting is saved on this phone.</Text>
            {([
              ['auto', 'Adaptive · Hindi + English'], ['en', 'English only'], ['hi', 'हिन्दी + English · देवनागरी'],
            ] as const).map(([value, label]) => <Button key={value}
              label={(transcriptionLanguage === value ? '✓ ' : '') + label} variant={transcriptionLanguage === value ? 'primary' : 'outline'}
              accessibilityState={{ selected: transcriptionLanguage === value }}
              action={() => { setTranscriptionLanguage(value); saveTranscriptionLanguage(value); }} />)}
          </View>
          <View style={s.card}>
            <Text style={s.fieldLabel}>On-device speech pack</Text>
            <Text style={s.muted}>Included in this app. First install unpacks the speech and speaker models on this phone. After installation, recording transcription and speaker separation need no internet and meeting audio stays on this device.</Text>
            {offlineStates.map(({ id, state }) => <Text key={id} style={s.small}>
              On-device speech + speaker separation · {state.status === 'READY' ? 'Ready' : state.status === 'DOWNLOADING' ? 'Preparing' : state.status === 'EXTRACTING' ? 'Installing' : state.status === 'ERROR' ? `Needs retry · ${state.error ?? 'install failed'}` : 'Not installed'}
            </Text>)}
            <Button label={downloadingModels ? 'Installing offline speech pack…' : offlineStates.every(item => item.state.status === 'READY') ? 'Offline speech pack ready' : 'Install offline speech pack · included'}
              icon={downloadingModels ? 'sync-outline' : 'download-outline'} variant={offlineStates.every(item => item.state.status === 'READY') ? 'outline' : 'primary'}
              action={() => void installOfflineModels()} />
            <Text style={s.muted}>Adaptive mode samples up to 20 seconds near the start, then uses one recognizer for the full meeting. Hindi appears in Devanagari and English words in Latin script. Fast language changes later may be missed. Some low-probability words and decoder cut-offs are marked for review, but other plausible-sounding errors may not be flagged. Listen, correct what you can confirm, and check names before sharing.</Text>
            <Text style={s.muted}>Try the bundled synthetic short English clip and two-speaker English meeting in Adaptive mode. They check transcription against known scripts, language identification, speaker separation, and word timing on this phone. These checks do not create a meeting or upload audio.</Text>
            <Button label={offlineSampleRunning ? 'Checking offline speech…' : 'Test offline speech with synthetic clips'} variant="outline" disabled={offlineSampleRunning} action={() => void runOfflineSampleCheck()} />
            {!!offlineCheck && <Text selectable style={s.small}>{offlineCheck}</Text>}
          </View>
          <View style={s.card}>
            <Text style={s.fieldLabel}>Model sources & licences</Text>
            <Text style={s.muted}>The bundled Shruti and Cactus models declare Apache-2.0. Their publisher reports commercially usable training sources, but the MUCS rehost card and original corpus list different licences, and Vaani access has specific terms. Institute review is required before wider distribution or real-meeting use.</Text>
            <Button label={modelLicensesOpen ? 'Hide model sources' : 'View model sources'} variant="outline"
              accessibilityState={{ expanded: modelLicensesOpen }}
              action={() => setModelLicensesOpen(value => !value)} />
            {modelLicensesOpen && <>
              <Text style={s.small}>Whisper Base · MIT · OpenAI</Text>
              <Button label="Open Whisper licence" icon="open-outline" variant="outline"
                action={() => void Linking.openURL('https://github.com/openai/whisper/blob/main/LICENSE').catch(() => setError('Could not open the Whisper licence link.'))} />
              <Text style={s.small}>Shruti Hindi · Apache 2.0 · Udgam Labs</Text>
              <Button label="Open Shruti model card" icon="open-outline" variant="outline"
                action={() => void Linking.openURL('https://huggingface.co/udgamlabs/Shruti').catch(() => setError('Could not open the Shruti model card.'))} />
              <Text style={s.small}>Cactus native speech runtime · Apache 2.0 · Cactus Compute</Text>
              <Button label="Open Cactus runtime source" icon="open-outline" variant="outline"
                action={() => void Linking.openURL('https://huggingface.co/Cactus-Compute/cactus').catch(() => setError('Could not open the Cactus runtime source.'))} />
              <Text style={s.small}>Pyannote segmentation 3.0 · MIT</Text>
              <Button label="Open segmentation model card" icon="open-outline" variant="outline"
                action={() => void Linking.openURL('https://huggingface.co/pyannote/segmentation-3.0').catch(() => setError('Could not open the segmentation model card.'))} />
              <Text style={s.small}>3D-Speaker ERes2Net · Apache 2.0</Text>
              <Button label="Open 3D-Speaker licence" icon="open-outline" variant="outline"
                action={() => void Linking.openURL('https://github.com/modelscope/3D-Speaker/blob/main/LICENSE').catch(() => setError('Could not open the 3D-Speaker licence.'))} />
              <Text style={s.small}>The publisher's Shruti notice identifies MUCS 2021 with CC-BY-4.0 on a rehosted card but CC-BY-SA-4.0 for the original corpus. Vaani was accessed under a commercial-use option. Review the exact terms and required attribution with the institute before distributing this build.</Text>
            </>}
          </View>
        </>}
        {dialog.type === 'retention' && <>
          <Text style={s.muted}>Use the period approved by your institute. This device flags meetings after that many 24-hour periods from creation. Afterword never deletes them automatically or enforces a central policy.</Text>
          <View style={s.field}><Text style={s.fieldLabel}>Review after (days)</Text>
            <TextInput accessibilityLabel="Retention review period in days" style={s.input} value={retentionInput}
              onChangeText={setRetentionInput} keyboardType="number-pad" maxLength={4} placeholder="Enter 1–3650 days" placeholderTextColor={color.muted} />
          </View>
          <Button label="Save review period" action={saveRetention} disabled={parseRetentionDays(retentionInput) === undefined} />
          {retentionDays !== undefined && <Button label="Clear review period" variant="outline" action={() => {
            try { saveRetentionDays(undefined); setRetentionDays(undefined); setRetentionInput(''); }
            catch (issue) { setError(errorMessage(issue)); }
          }} />}
          <Text accessibilityRole="header" style={s.sectionTitle}>Due for review</Text>
          {!retentionDays ? <Text style={s.small}>Set a review period to see due meetings.</Text> :
            !reviewQueue.length && <Text style={s.small}>No meetings are due for review.</Text>}
          {reviewQueue.map(meeting => <View key={meeting.id} style={s.card}>
            <Text style={s.fieldLabel}>{meeting.title}</Text>
            <Text style={s.small}>Created {new Date(meeting.createdAt).toLocaleDateString()}</Text>
            <Button label="Review meeting" variant="outline" disabled={capturing || !!processing || recording.busy}
              action={() => { setDialog(undefined); openMeeting(meeting); }} />
            <Button label="Delete meeting" variant="danger" disabled={capturing || !!processing || recording.busy}
              action={() => confirmRetentionDeletion(meeting)} />
          </View>)}
        </>}
        {dialog.type === 'profile' && <>
          {identity && <View style={s.card}><Text style={s.fieldLabel}>Institute enrollment</Text>
            <Text style={s.muted}>{identity.org} · {identity.member}</Text>
            <Text style={s.small}>Signed enrollment for this installation. The local profile name remains a separate device label.</Text>
            {renew && <>
              <TextInput accessibilityLabel="Renewal enrollment code" style={s.input} value={renewalCode} onChangeText={setRenewalCode}
                autoCapitalize="none" autoCorrect={false} multiline maxLength={1200} placeholder="Paste renewal code" placeholderTextColor={color.muted} />
              <Button label="Renew institute enrollment" variant="outline" disabled={!renewalCode.trim() || capturing || !!processing || recording.busy}
                action={() => {
                  const issue = renew(renewalCode);
                  setRenewalMessage(issue ?? 'Institute enrollment renewed.');
                  if (!issue) setRenewalCode('');
                }} />
              {!!renewalMessage && <Text accessibilityLiveRegion="polite" style={s.small}>{renewalMessage}</Text>}
            </>}
          </View>}
          <Text style={s.muted}>This profile belongs to this device only. It is not a verified institute account and does not grant access to other people’s meetings.</Text>
          <View style={s.field}><Text style={s.fieldLabel}>Your name</Text><TextInput style={s.input} accessibilityLabel="Your name" value={nameInput} onChangeText={setNameInput} maxLength={60} /></View>
          <Button label="Save profile" action={saveProfile} />
          <View style={s.card}>
            <Text style={s.fieldLabel}>Permissions</Text>
            <Text style={s.muted}>Microphone · {micPermission}. Requested only when you start recording. No contacts, camera, or location access is requested.</Text>
            <Button label="Open device permission settings" icon="settings-outline" variant="outline" action={() => void Linking.openSettings()} />
          </View>
          <View style={s.card}>
            <Text style={s.fieldLabel}>Local storage and recovery</Text>
            <Text style={s.muted}>Your meeting library and encryption keys stay on this device. Afterword does not back them up or sync them. If this phone is lost, reset, or the app data or secure keys are removed, recordings may no longer be recoverable. Share selected text to keep a copy under your institute’s policy; this does not back up audio or let you restore the meeting inside Afterword.</Text>
            <Text style={s.small}>This pilot has no full-library export or restore. Keep the app installed and protect the device until your institute approves a recovery plan.</Text>
          </View>
          <View style={s.card}>
            <Text style={s.fieldLabel}>App lock</Text>
            <Text style={s.muted}>{deviceLock ? 'Biometric lock is enabled for this device.' : 'Optional device biometrics can protect the app when you lock it. This does not replace an institute login.'}</Text>
            {deviceLock ? <>
              <Button label="Lock Afterword now" icon="lock-closed-outline" variant="outline" action={lockDevice} />
              <Button label="Turn off biometric lock" variant="outline" action={() => Alert.alert('Turn off app lock?', 'Anyone who can open this phone can then open Afterword.', [
                { text: 'Keep lock', style: 'cancel' }, { text: 'Turn off', style: 'destructive', onPress: () => {
                  setDeviceLockEnabled(false); setDeviceLock(false); setUnlocked(true); setDialog(undefined);
                } },
              ])} />
            </> : <Button label="Enable Face ID / fingerprint lock" icon="finger-print-outline" action={() => void enableDeviceLock()} />}
          </View>
          <View style={s.card}>
            <Text style={s.fieldLabel}>Your meeting data</Text>
            <Text style={s.muted}>Meetings, transcripts, participant names, speaker corrections, and follow-up status are stored in an encrypted database on this device. While recording or paused, the audio is in a temporary file in Afterword's private storage and isn't encrypted yet. Afterword encrypts it when you stop and the save finishes. Playback and processing temporarily decrypt audio into the app cache. Offline speech processing stays here. Nothing leaves this device unless you explicitly share selected text.</Text>
          </View>
          <View style={s.card}>
            <Text style={s.fieldLabel}>Retention review</Text>
            <Text style={s.muted}>{retentionDays ? `Review after ${retentionDays} days on this device.` : 'No review period is configured.'} Set the period supplied by your institute.</Text>
            <Button label="Manage retention review" variant="outline" action={openRetention} />
          </View>
          <View style={s.card}>
            <Text style={s.fieldLabel}>Remove saved meetings</Text>
            <Text style={s.muted}>Delete all real meetings from this device when your institute's retention rule or device-return process requires it. Synthetic samples, your local profile, and participant names are kept. This cannot erase copies already shared to another app, guarantee flash-storage erasure, or replace an institute device-wipe process.</Text>
            <Button label="Delete all saved meetings" icon="trash-outline" variant="danger"
              disabled={capturing || !!processing} action={confirmDeleteAllMeetings} />
          </View>
          <Button label="Speech & language settings" icon="settings-outline" variant="outline" action={() => { setDialog(undefined); settings(); }} />
        </>}
        {dialog.type === 'participants' && <>
          <Text style={s.muted}>Choose people before recording. Names stay on this device; after processing, assign diarized speakers to these people yourself. Afterword does not recognize a person by voice.</Text>
          <View style={s.row}>
            <TextInput style={[s.input, s.fill]} accessibilityLabel="Add participant name" value={input}
              onChangeText={setInput} placeholder="Add a person" placeholderTextColor={color.muted} maxLength={60}
              returnKeyType="done" onSubmitEditing={addContact} />
            <IconButton icon="add" label="Add participant to contacts" action={addContact} />
          </View>
          {!contacts.length && <Text style={s.small}>Your private participant list will grow as you add people.</Text>}
          {contacts.map(name => {
            const chosen = participants.includes(name);
            return <Pressable key={name} accessibilityRole="checkbox" accessibilityState={{ checked: chosen }}
              onPress={() => toggleParticipant(name)} style={[s.card, s.row]}>
              <Icon name={chosen ? 'checkmark-circle' : 'ellipse-outline'} tint={chosen ? color.green : color.muted} />
              <Text style={[s.bodyText, s.fill]}>{name}</Text><Text style={s.small}>{chosen ? 'Joining' : 'Tap to add'}</Text>
            </Pressable>;
          })}
          <Button label={`Done · ${participants.length} selected`} action={() => setDialog(undefined)} />
        </>}
        {dialog.type === 'consent' && <>
          <Text style={s.muted}>Tell everyone before recording starts. Your confirmation is saved with this meeting as a local timestamp. It records the recorder's acknowledgment, not each participant's consent or a signed consent record. Keep the participant list current and follow your institute's rules. While recording or paused, audio is in a temporary file in Afterword's private storage and isn't encrypted yet. Afterword encrypts it when you stop and the save finishes. Notes and transcripts are stored in an encrypted local database. Playback and processing temporarily decrypt audio into the app cache. Confirm your institute's rules for recording, retention, and deletion before using Afterword for a real meeting.</Text>
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: recordingConsentConfirmed }}
            onPress={() => setRecordingConsentConfirmed(value => !value)} style={[s.card, s.row]}>
            <Icon name={recordingConsentConfirmed ? 'checkbox' : 'square-outline'} tint={recordingConsentConfirmed ? color.green : color.muted} />
            <Text style={[s.bodyText, s.fill]}>I've informed everyone and have permission to record this meeting.</Text>
          </Pressable>
          <Button label="Start recording" icon="mic" disabled={!recordingConsentConfirmed || recording.busy}
            action={() => { if (!recordingConsentConfirmed || accessEnding) return; setDialog(undefined); void recording.start(participants, Date.now()).finally(() => void refreshMicrophonePermission()); }} />
        </>}
        {dialog.type === 'share' && <>
          {dialog.meeting.recoveredAfterInterruption && !dialog.meeting.recoveryReviewedAt && <View style={s.card}><Text style={s.fieldLabel}>Review required before sharing</Text><Text style={s.muted}>This recording was recovered after an unexpected close. Listen to the audio and check the transcript, then mark the recovery reviewed in the meeting details.</Text></View>}
          <Text style={s.muted}>Choose exactly what to send. Your phone’s share sheet lets you select an app and recipient. Audio is never attached; the receiving app may retain exported notes.</Text>
          <Button label="Share minute-by-minute brief" icon="sparkles-outline" disabled={!dialog.meeting.recoveryReviewedAt && !!dialog.meeting.recoveredAfterInterruption || !dialog.meeting.summary?.highlights.length}
            action={() => void shareMeeting(dialog.meeting, 'brief')} />
          <Button label="Share team handoff" icon="people-outline" disabled={!dialog.meeting.recoveryReviewedAt && !!dialog.meeting.recoveredAfterInterruption || !dialog.meeting.summary?.highlights.some(item => item.kind === 'action' || item.kind === 'decision')}
            variant="outline" action={() => void shareMeeting(dialog.meeting, 'handoff')} />
          <Button label="Share decisions & follow-ups" icon="checkbox-outline" disabled={!dialog.meeting.recoveryReviewedAt && !!dialog.meeting.recoveredAfterInterruption || !dialog.meeting.summary?.highlights.some(item => item.kind === 'action' || item.kind === 'decision')}
            variant="outline" action={() => void shareMeeting(dialog.meeting, 'actions')} />
          <Button label="Share full transcript" icon="document-text-outline" disabled={!dialog.meeting.recoveryReviewedAt && !!dialog.meeting.recoveredAfterInterruption || !dialog.meeting.turns?.length}
            variant="outline" action={() => void shareMeeting(dialog.meeting, 'transcript')} />
        </>}
        {dialog.type === 'assignment' && <>
          <Text style={s.muted}>The source speaker stays shown as the person who said this. Assign an owner only when the meeting makes it clear; otherwise leave it unassigned.</Text>
          <Text style={s.bodyText}>{dialog.highlight.text}</Text>
          {dialog.meeting.actionOwners?.[actionId(dialog.highlight)] && !dialog.meeting.sample && <>
            <Text style={s.small}>Open an email draft for this task. Add the colleague’s institute address and review it before sending.</Text>
            <Button label="Draft email to assignee" icon="mail-outline" variant="outline"
              action={() => {
                if (dialog.type !== 'assignment') return;
                const owner = dialog.meeting.actionOwners?.[actionId(dialog.highlight)];
                if (owner) void draftAssignmentEmail(dialog.meeting, dialog.highlight, owner);
              }} />
          </>}
          <Button label="Leave unassigned" variant="outline" action={() => saveActionOwner(dialog.meeting, dialog.highlight)} />
          {[...new Set([...(dialog.meeting.participants ?? []), ...Object.values(dialog.meeting.speakerNames)])].map(name => (
            <Button key={name} label={`${dialog.meeting.actionOwners?.[actionId(dialog.highlight)] === name ? '✓ ' : ''}Assign to ${name}`}
              variant="outline" action={() => saveActionOwner(dialog.meeting, dialog.highlight, name)} />
          ))}
        </>}
        {dialog.type === 'title' && <>
          <Text style={s.fieldLabel}>Meeting title</Text>
          <TextInput style={s.input} accessibilityLabel="Meeting title" value={input} onChangeText={setInput} maxLength={100} />
          <Button label="Save title" disabled={!input.trim()} action={() => {
            if (patch(dialog.meeting.id, old => ({ ...old, title: input.trim() }))) setDialog(undefined);
          }} />
          {processing !== dialog.meeting.id && <Button label="Delete meeting" icon="trash-outline" variant="outline"
            action={() => Alert.alert('Delete this meeting?', 'This removes its audio and notes from this device.',
              [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => {
                if (mutate(items => {
                  const selected = items.find(item => item.id === dialog.meeting.id);
                  if (selected && !removeMeeting(selected)) setError('The meeting is removed from your library. Some audio files could not be deleted yet; Afterword will retry when it opens again.');
                })) { setDialog(undefined); back(); }
              } }])} />}
        </>}
        {dialog.type === 'turn' && <>
          <Text style={s.muted}>{speakerName(dialog.meeting, dialog.turn.speaker) + ' · ' + clock(dialog.turn.start)}</Text>
          <Text style={s.fieldLabel}>Transcript words</Text>
          {!!reviewRanges.length && <Text style={s.small}>Highlighted words need a human check. Listen to this moment and correct what you can confirm.</Text>}
          {!reviewRanges.length && <Text style={s.small}>Select words you could not hear clearly and mark them for review. If you edit the text, select review words again after your last edit.</Text>}
          <TextInput style={[s.input, { minHeight: 96, textAlignVertical: 'top' }]} accessibilityLabel="Transcript words" multiline
            value={turnText} onChangeText={value => {
              setTurnText(value);
              if (value !== dialog.turn.text) setReviewRanges([]);
            }} onSelectionChange={event => setTurnSelection(event.nativeEvent.selection)} maxLength={4000} />
          <Button label="Mark selected words for review" variant="outline" disabled={turnSelection.start === turnSelection.end}
            action={() => {
              const range = { from: Math.min(turnSelection.start, turnSelection.end), to: Math.max(turnSelection.start, turnSelection.end) };
              setReviewRanges(previous => {
                const merged: Array<{ from: number; to: number }> = [];
                for (const next of [...previous, range].sort((a, b) => a.from - b.from)) {
                  const last = merged[merged.length - 1];
                  if (last && next.from <= last.to) last.to = Math.max(last.to, next.to);
                  else merged.push({ ...next });
                }
                return merged;
              });
            }} />
          <Button label="Save transcript correction" action={() => {
            const corrected = turnText.trim();
            if (!corrected) return Alert.alert('Transcript words', 'Enter the words you can confirm, or keep the original transcript.');
            let needsActionReview = false;
            if (patch(dialog.meeting.id, old => {
              const turns = old.turns?.map(turn => turn.id === dialog.turn.id
                ? { ...turn, text: corrected, words: corrected === dialog.turn.text ? turn.words : undefined,
                  unclearWords: reviewRanges.filter(range => range.from >= 0 && range.to > range.from && range.to <= corrected.length),
                  reviewReason: corrected === dialog.turn.text ? turn.reviewReason : undefined } : turn);
              const summary = summarize(turns ?? []);
              const tracking = reconcileActionTracking(old, summary);
              needsActionReview = tracking.needsReview;
              return { ...old, turns, summary,
                completed: tracking.completed,
                actionOwners: tracking.actionOwners,
                closeout: undefined };
            })) {
              setDialog(undefined);
              if (needsActionReview) Alert.alert('Review follow-ups', 'Some previous assignments or completion marks could not be matched safely. Please review the updated follow-ups.');
            }
          }} />
          <Button label="Rename this speaker everywhere" variant="outline" icon="person-outline" action={() => {
            setInput(speakerName(dialog.meeting, dialog.turn.speaker));
            setDialog({ ...dialog, type: 'rename' });
          }} />
          {!!dialog.meeting.participants?.length && <>
            <Text style={s.fieldLabel}>Assign this diarized voice to a participant</Text>
            <Text style={s.small}>This changes the speaker name throughout this meeting.</Text>
            <View style={s.inline}>{dialog.meeting.participants.map(name => <Button key={name} variant="outline"
              label={`${speakerName(dialog.meeting, dialog.turn.speaker) === name ? '✓ ' : ''}${name}`}
              action={() => {
                if (patch(dialog.meeting.id, old => ({ ...old, speakerNames: { ...old.speakerNames, [dialog.turn.speaker]: name }, closeout: undefined }))) setDialog(undefined);
              }} />)}</View>
          </>}
          <Text style={s.fieldLabel}>Assign just this turn to</Text>
          <View style={s.inline}>{[...new Set(dialog.meeting.turns?.map(turn => turn.speaker))].filter(speaker =>
            speaker !== dialog.turn.speaker).map(speaker => <Button key={speaker} variant="outline"
              label={speakerName(dialog.meeting, speaker)} action={() => {
                if (patch(dialog.meeting.id, old => ({ ...old, turns: old.turns?.map(turn =>
                  turn.id === dialog.turn.id ? { ...turn, speaker } : turn), closeout: undefined }))) setDialog(undefined);
              }} />)}
            <Button label="New speaker" variant="outline" icon="add" action={() => {
              if (patch(dialog.meeting.id, old => {
                const nums = old.turns?.map(turn => Number(turn.speaker)).filter(Number.isFinite) ?? [];
                const used = Object.keys(old.speakerNames).map(Number).filter(Number.isFinite);
                const speaker = String(Math.max(0, ...nums, ...used) + 1);
                return { ...old, turns: old.turns?.map(turn => turn.id === dialog.turn.id ? { ...turn, speaker } : turn), closeout: undefined };
              })) setDialog(undefined);
            }} /></View>
          <Button label="Link an earlier moment" icon="link-outline" action={() => {
            setFilter(''); setLinkMeeting(undefined); setDialog({ ...dialog, type: 'link' });
          }} />
        </>}
        {dialog.type === 'rename' && <>
          <TextInput style={s.input} accessibilityLabel="Speaker name" maxLength={50} value={input} onChangeText={setInput} />
          <Button label="Save speaker name" disabled={!input.trim()} action={() => {
            try {
              const name = input.trim().replace(/\s+/g, ' ');
              setContacts(saveContact(name));
              if (patch(dialog.meeting.id, old => ({ ...old, speakerNames: {
                ...old.speakerNames, [dialog.turn.speaker]: name,
              }, closeout: undefined }))) setDialog(undefined);
            } catch (issue) { Alert.alert('Speaker name', errorMessage(issue)); }
          }} />
        </>}
        {dialog.type === 'link' && <>
          <Text style={s.muted}>Choose a transcript turn to attach as a manual reference.</Text>
          {selectedLinkMeeting ? <>
            <Button label="Change meeting" variant="outline" icon="arrow-back" action={() => { setLinkMeeting(undefined); setFilter(''); }} />
            <TextInput style={s.input} accessibilityLabel="Search transcript" placeholder="Search words or time" placeholderTextColor={color.muted}
              value={filter} onChangeText={setFilter} />
            {!matchingTurns.length && <Text style={s.muted}>No matching earlier turns.</Text>}
            {matchingTurns.slice(0, 40).map(turn => <Pressable key={turn.id} style={s.card} accessibilityRole="button"
              onPress={() => applyLink(dialog.meeting, dialog.turn, selectedLinkMeeting, turn)}>
              <Text style={s.link}>{clock(turn.start) + ' · ' + speakerName(selectedLinkMeeting, turn.speaker)}</Text>
              <Text style={s.bodyText} numberOfLines={3}>{turn.text}</Text>
            </Pressable>)}
            {matchingTurns.length > 40 && <Text style={s.small}>Showing the first 40 matches. Search to narrow the list.</Text>}
          </> : earlierMeetings.map(item => <Button key={item.id} variant="outline" label={item.id === dialog.meeting.id
            ? 'This meeting' : item.title + (item.sample ? ' · Sample' : '')} action={() => setLinkMeeting(item.id)} />)}
        </>}
        </ScrollView>
      </View>
    </Sheet>}
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  brand: { width: 43, height: 43, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: color.hero },
  brandRow: { flexWrap: 'wrap' },
  brandLockup: { flexShrink: 1 },
  brandText: { color: color.ink, fontWeight: '800', fontSize: 20, letterSpacing: -0.5, flexShrink: 1 },
  hero: { backgroundColor: color.hero, padding: 17, borderRadius: 25, gap: 12 },
  heroNote: { color: color.lavender, fontSize: 12, lineHeight: 17 },
  heroLabel: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'flex-start',
    backgroundColor: '#403551', borderRadius: 50, paddingHorizontal: 11, paddingVertical: 6 },
  heroStatus: { color: color.white, fontSize: 12, fontWeight: '700' },
  dot: { width: 7, height: 7, borderRadius: 7, backgroundColor: '#D5BFFF' },
  timer: { color: color.white, fontSize: 24, fontWeight: '800', fontVariant: ['tabular-nums'] },
  wave: { height: 55, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 4 },
  bar: { width: 4, borderRadius: 4 },
  meeting: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  meetingIcon: { backgroundColor: color.pale, height: 44, width: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  meetingTitle: { color: color.ink, fontSize: 16, fontWeight: '800', lineHeight: 20 },
  navigation: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: color.white,
    borderTopWidth: 1, borderColor: color.line, paddingVertical: 5 },
  navItem: { flex: 1, maxWidth: 250, minHeight: 49, alignItems: 'center', justifyContent: 'center', gap: 3 },
  error: { margin: 12, padding: 9, backgroundColor: color.rose, borderRadius: 14, flexDirection: 'row', gap: 8, alignItems: 'center' },
});

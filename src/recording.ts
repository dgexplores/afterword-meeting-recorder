import { useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import {
  RecordingPresets, requestNotificationPermissionsAsync, requestRecordingPermissionsAsync, setAudioModeAsync,
  useAudioRecorder, useAudioRecorderState,
} from 'expo-audio';
import * as Notifications from 'expo-notifications';
import { randomUUID } from 'expo-crypto';
import { File } from 'expo-file-system';
import type { Meeting } from './model';
import { feedback } from './motion';
import { audioFile, encryptMeetingAudio } from './storage';

const options = {
  ...RecordingPresets.HIGH_QUALITY,
  directory: 'document' as const,
  numberOfChannels: 1,
  sampleRate: 24000,
  bitRate: 48000,
  isMeteringEnabled: true,
};
const maximumRecordingMillis = 60 * 60 * 1000;
type Phase = 'idle' | 'recording' | 'paused' | 'interrupted' | 'saving';
type Pending = { uri: string; meeting: Meeting };

export function useRecording(onSaved: (meeting: Meeting) => void, onError: (message: string) => void) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [saving, setSaving] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [levels, setLevels] = useState<number[]>([]);
  const [foregroundOnly, setForegroundOnly] = useState(false);
  const locked = useRef(false);
  const recordingSessionActive = useRef(false);
  const started = useRef(0);
  const activeMeetingId = useRef<string | null>(null);
  const activeParticipants = useRef<string[]>([]);
  const activeNotice = useRef<{ confirmedAt: number; participantNames: string[] } | null>(null);
  const pending = useRef<Pending | null>(null);
  const nativeWasRecording = useRef(false);
  const maximumDurationFinishRequested = useRef(false);
  const notificationCategory = useRef('afterword_recording');
  const actionHandlers = useRef<{ pause: () => Promise<void>; finish: () => Promise<void> }>({
    pause: async () => {}, finish: async () => {},
  });
  const recorder = useAudioRecorder(options, status => {
    if (status.hasError && !locked.current) {
      setPhase('interrupted');
      onError('The microphone was interrupted. Try saving any audio that was captured.');
    }
  });
  const state = useAudioRecorderState(recorder, 250);
  async function updateLockScreenControls(paused: boolean) {
    if (Platform.OS !== 'ios') return;
    notificationCategory.current = paused ? 'afterword_paused' : 'afterword_recording';
    await Notifications.scheduleNotificationAsync({
      identifier: 'afterword-recording-controls',
      content: {
        title: 'Afterword recording', body: paused ? 'Recording is paused.' : 'Audio is being recorded on this device.',
        categoryIdentifier: notificationCategory.current, sound: false,
      },
      trigger: null,
    });
  }
  useEffect(() => {
    void Notifications.setNotificationCategoryAsync('afterword_recording', [
      { identifier: 'pause', buttonTitle: 'Pause', options: { opensAppToForeground: true } },
      { identifier: 'stop', buttonTitle: 'Stop & save', options: { isDestructive: true, opensAppToForeground: true } },
    ]);
    void Notifications.setNotificationCategoryAsync('afterword_paused', [
      { identifier: 'resume', buttonTitle: 'Resume', options: { opensAppToForeground: true } },
      { identifier: 'stop', buttonTitle: 'Stop & save', options: { isDestructive: true, opensAppToForeground: true } },
    ]);
    return Notifications.addNotificationResponseReceivedListener(response => {
      if (response.notification.request.identifier !== 'afterword-recording-controls') return;
      const action = response.actionIdentifier;
      if (action === 'pause' || action === 'resume') void actionHandlers.current.pause();
      if (action === 'stop') void actionHandlers.current.finish();
    }).remove;
  }, []);
  actionHandlers.current = { pause: togglePause, finish };
  useEffect(() => {
    if (!foregroundOnly || phase !== 'recording') return;
    const pauseOutsideApp = (appState: string | null | undefined) => {
      if (!appState || appState === 'active' || locked.current) return;
      try {
        const status = recorder.getStatus();
        setElapsed(previous => Math.max(previous, status.durationMillis));
        if (status.isRecording) recorder.pause();
        setPhase(status.canRecord ? 'paused' : 'interrupted');
        onError('Recording paused because background capture is unavailable on this device. Return to Afterword to resume or save.');
      } catch {
        setPhase('interrupted');
        onError('Recording was interrupted while leaving Afterword. Try saving the captured audio.');
      }
    };
    pauseOutsideApp(AppState.currentState);
    const subscription = AppState.addEventListener('change', pauseOutsideApp);
    return () => subscription.remove();
  }, [foregroundOnly, phase, recorder, onError]);
  useEffect(() => {
    if (phase !== 'recording' || locked.current) return;
    if (state.isRecording) {
      nativeWasRecording.current = true;
      if (typeof state.metering === 'number' && Number.isFinite(state.metering)) {
        const level = Math.max(0, Math.min(1, (state.metering + 65) / 60));
        setLevels(previous => [...previous.slice(-23), level]);
      }
    } else if (nativeWasRecording.current && !recorder.getStatus().isRecording) {
      nativeWasRecording.current = false;
      setElapsed(previous => Math.max(previous, state.durationMillis));
      setPhase(state.canRecord ? 'paused' : 'interrupted');
    }
  }, [phase, recorder, state]);

  useEffect(() => {
    if (saving || phase === 'idle' || phase === 'saving' || state.durationMillis < maximumRecordingMillis || maximumDurationFinishRequested.current) return;
    maximumDurationFinishRequested.current = true;
    onError('The 60-minute recording limit was reached. Afterword is saving this meeting now.');
    void finish();
  }, [finish, onError, phase, saving, state.durationMillis]);

  async function run(task: () => Promise<void>) {
    if (locked.current) return;
    locked.current = true;
    setSaving(true);
    try {
      await task();
    } catch (error) {
      if (phase === 'idle') recordingSessionActive.current = false;
      onError(error instanceof Error ? error.message : 'The recording operation failed.');
    } finally {
      locked.current = false;
      setSaving(false);
    }
  }

  async function start(participants: string[], noticeConfirmedAt: number) {
    await run(async () => {
      if (phase !== 'idle') return;
      // Permissions can temporarily move the app out of the foreground. Mark
      // the in-progress capture before requesting them so biometric auto-lock
      // does not lock the UI before native recording starts.
      recordingSessionActive.current = true;
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) {
        throw new Error(permission.canAskAgain
          ? 'Microphone access is needed to record.'
          : 'Enable microphone access for Afterword in your device settings.');
      }
      const meetingId = randomUUID();
      maximumDurationFinishRequested.current = false;
      activeMeetingId.current = meetingId;
      activeParticipants.current = [...new Set(participants.map(name => name.trim()).filter(Boolean))];
      activeNotice.current = { confirmedAt: noticeConfirmedAt, participantNames: activeParticipants.current };
      let background = true;
      setForegroundOnly(false);
      if (Platform.OS === 'android' && Number(Platform.Version) >= 33) {
        const notificationPermission = await requestNotificationPermissionsAsync().then(result => result.granted).catch(() => false);
        if (!notificationPermission) onError('Android notifications are disabled. Enable notifications to see recording controls outside Afterword.');
      } else if (Platform.OS === 'ios') {
        const notificationPermission = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowBadge: false, allowSound: false } }).then(result => result.granted).catch(() => false);
        if (!notificationPermission) onError('Lock-screen controls require Afterword notifications to be allowed.');
      }
      const configure = (allowsBackgroundRecording: boolean) => setAudioModeAsync({
        allowsRecording: true, allowsBackgroundRecording, playsInSilentMode: true, interruptionMode: 'doNotMix',
      });
      try {
        try {
          await configure(true);
          await recorder.prepareToRecordAsync({ ...options, fileName: `meeting-${meetingId}` });
        } catch (error) {
          await configure(false);
          await recorder.prepareToRecordAsync({ ...options, fileName: `meeting-${meetingId}` });
          background = false;
        }
        // Set synchronously before starting native capture so AppState callbacks
        // cannot observe a stale React render and lock the UI mid-recording.
        recordingSessionActive.current = true;
        recorder.record({ forDuration: maximumRecordingMillis / 1000 });
      } catch {
        recordingSessionActive.current = false;
        if (recorder.getStatus().canRecord) await recorder.stop().catch(() => {});
        await setAudioModeAsync({ allowsRecording: false, allowsBackgroundRecording: false }).catch(() => {});
        activeMeetingId.current = null;
        activeParticipants.current = [];
        activeNotice.current = null;
        throw new Error('The microphone could not start. Please try again.');
      }
      nativeWasRecording.current = false;
      setForegroundOnly(!background);
      if (!background) onError('Background capture is unavailable. Keep Afterword open while recording.');
      if (Platform.OS === 'ios' && background) await updateLockScreenControls(false).catch(() => {});
      started.current = Date.now();
      setElapsed(0);
      setLevels([]);
      setPhase('recording');
      feedback.record();
    });
  }

  async function togglePause() {
    await run(async () => {
      if (phase === 'recording') {
        setElapsed(recorder.getStatus().durationMillis);
        recorder.pause();
        if (!foregroundOnly) await updateLockScreenControls(true).catch(() => {});
        setPhase('paused');
        feedback.selection();
      } else if (phase === 'paused') {
        nativeWasRecording.current = false;
        recorder.record();
        if (!foregroundOnly) await updateLockScreenControls(false).catch(() => {});
        setPhase('recording');
        feedback.selection();
      }
    });
  }

  async function finish() {
    await run(async () => {
      if (phase === 'idle') return;
      if (!pending.current) {
        const duration = Math.max(elapsed, recorder.getStatus().durationMillis) / 1000;
        try {
          if (phase !== 'interrupted' || recorder.getStatus().canRecord) await recorder.stop();
        } catch {
          if (!recorder.uri) {
            recordingSessionActive.current = false;
            setPhase('idle');
            activeMeetingId.current = null;
            activeParticipants.current = [];
            activeNotice.current = null;
            throw new Error('The microphone stopped before it produced a recording.');
          }
        } finally {
          await setAudioModeAsync({ allowsRecording: false, allowsBackgroundRecording: false }).catch(() => {});
        }
        const uri = recorder.uri;
        if (!uri || !new File(uri).size) {
          recordingSessionActive.current = false;
          setPhase('idle');
          activeMeetingId.current = null;
          activeParticipants.current = [];
          activeNotice.current = null;
          throw new Error('No audio was captured. Start a new recording and try again.');
        }
        const id = activeMeetingId.current ?? randomUUID();
        pending.current = { uri, meeting: {
          id, filename: 'meeting-' + id + '.m4a', title: 'Untitled meeting', duration,
          participants: activeParticipants.current,
          recordingNotice: activeNotice.current ?? undefined,
          createdAt: started.current || Date.now(), speakerNames: {}, completed: [], references: [],
        } };
        setElapsed(duration * 1000);
        setPhase('saving');
      }
      const pendingRecording = pending.current;
      if (!pendingRecording) throw new Error('The recording could not be finalized. Retry saving it.');
      const { uri, meeting } = pendingRecording;
      let storedMeeting: Meeting;
      try {
        const target = audioFile(meeting.filename!);
        if (!target.exists) await new File(uri).move(target);
        storedMeeting = await encryptMeetingAudio(meeting);
        pendingRecording.meeting = storedMeeting;
      } catch {
        throw new Error('The recording could not be saved. Free some storage and tap Retry save.');
      }
      pending.current = null;
      recordingSessionActive.current = false;
      if (Platform.OS === 'ios') await Notifications.cancelScheduledNotificationAsync('afterword-recording-controls').catch(() => {});
      activeMeetingId.current = null;
      activeParticipants.current = [];
      activeNotice.current = null;
      maximumDurationFinishRequested.current = false;
      setForegroundOnly(false);
      setPhase('idle');
      feedback.saved();
      onSaved(storedMeeting);
    });
  }

  return {
    phase, busy: saving, start, togglePause, finish, levels, foregroundOnly,
    isSessionActive: () => recordingSessionActive.current,
    seconds: (phase === 'recording' ? Math.max(state.durationMillis, elapsed) : elapsed) / 1000,
  };
}

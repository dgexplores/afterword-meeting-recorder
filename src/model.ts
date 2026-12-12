export type Turn = {
  id: string; start: number; end: number; speaker: string; text: string;
  /** Word start times supplied by an attention-enabled recognizer, when available. */
  words?: Array<{ text: string; start: number }>;
  /** Character ranges the recognizer or the user marked for human review. */
  unclearWords?: Array<{ from: number; to: number }>;
  /** The recognizer reached its per-chunk output limit; listen before sharing. */
  reviewReason?: 'decoder-limit';
};
export type TranscriptionLanguage = 'auto' | 'en' | 'hi';
export type Highlight = {
  kind: 'point' | 'decision' | 'action' | 'question' | 'risk' | 'disagreement';
  text: string;
  turnIds: string[];
};
export type Summary = { topic: string; highlights: Highlight[] };
export type Reference = { sourceTurn: string; meetingId: string; turnId: string };
export type Meeting = {
  id: string;
  title: string;
  createdAt: number;
  duration: number;
  filename?: string;
  sample?: true;
  participants?: string[];
  /** This orphaned recording was recovered after an unexpected app/process close and may be incomplete. */
  recoveredAfterInterruption?: true;
  /** The user acknowledged reviewing an audio file recovered after interruption. */
  recoveryReviewedAt?: number;
  /** Local recorder attestation recorded at capture start; not participant consent evidence. */
  recordingNotice?: { confirmedAt: number; participantNames: string[] };
  turns?: Turn[];
  summary?: Summary;
  /** Explicit local assignment of follow-up highlights; the source speaker is not assumed to be the owner. */
  actionOwners?: Record<string, string>;
  /** Device-local closeout review state; never synced to a service. */
  closeout?: { briefReviewed: boolean; confirmedActionIds: string[]; reviewedRelatedActionIds: string[] };
  speakerNames: Record<string, string>;
  completed: string[];
  references: Reference[];
};

export function speakerName(meeting: Meeting, speaker: string) {
  return meeting.speakerNames[speaker] ??
    (speaker === 'unknown' ? 'Unassigned' : 'Speaker ' + speaker);
}

export function clock(seconds: number) {
  const total = Math.floor(Math.max(0, seconds || 0));
  return Math.floor(total / 60).toString().padStart(2, '0') + ':' + (total % 60).toString().padStart(2, '0');
}

export function minutes(meeting: Meeting) {
  const last = Math.max(0, Math.ceil(meeting.duration / 60) - 1);
  return Array.from({ length: last + 1 }, (_, index) => index * 60);
}

export function actionId(highlight: Highlight) {
  return JSON.stringify([highlight.turnIds, highlight.text]);
}

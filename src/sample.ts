import type { Meeting } from './model';
import script from './sample.json';
import earlier from './sample-earlier.json';

export const sampleAudio: Record<string, number> = {
  'sample-pilot': require('../assets/sample.m4a'),
  'sample-earlier': require('../assets/sample-earlier.m4a'),
  'test-short-english': require('../assets/sample-short-english.m4a'),
};
export const sample: Meeting = {
  id: 'sample-pilot',
  title: 'Pilot launch planning',
  sample: true,
  participants: ['Maya', 'Jordan'],
  createdAt: new Date(2026, 10, 27, 10).getTime(),
  duration: 86,
  turns: script.turns,
  speakerNames: { '1': 'Maya', '2': 'Jordan' },
  completed: [],
  references: [{ sourceTurn: '5', meetingId: 'sample-earlier', turnId: '2' }],
  summary: {
    topic: 'Launching a small onboarding pilot',
    highlights: [
      { kind: 'point', text: 'Start with a small group and watch where admins get stuck.', turnIds: ['1'] },
      { kind: 'point', text: 'Use the pilot to improve support coverage and the setup checklist.', turnIds: ['2', '4'] },
      { kind: 'risk', text: 'The main risk is support coverage; the small pilot gives the team room to answer questions while improving the setup checklist.', turnIds: ['2'] },
      { kind: 'decision', text: 'Invite ten workspace admins on Thursday with live onboarding.', turnIds: ['3'] },
      { kind: 'decision', text: 'Review onboarding feedback together at a Friday debrief.', turnIds: ['6'] },
      { kind: 'action', text: 'Send the invites by Wednesday afternoon.', turnIds: ['3'] },
      { kind: 'action', text: 'Update the setup checklist before launch.', turnIds: ['4'] },
      { kind: 'action', text: 'Bring the top three onboarding issues to Friday’s debrief.', turnIds: ['6'] },
    ],
  },
};

export const earlierSample: Meeting = {
  id: 'sample-earlier',
  title: 'Support coverage check',
  sample: true,
  participants: ['Maya', 'Jordan'],
  createdAt: new Date(2026, 10, 25, 10).getTime(),
  duration: 30,
  turns: earlier.turns,
  speakerNames: { '1': 'Maya', '2': 'Jordan' },
  completed: [],
  references: [],
  summary: {
    topic: 'Support coverage for the onboarding pilot',
    highlights: [
      { kind: 'point', text: 'Maya can host Thursday afternoon office hours.', turnIds: ['1'] },
      { kind: 'point', text: 'Jordan will confirm coverage with support.', turnIds: ['2'] },
      { kind: 'decision', text: 'Reserve the first afternoon for live onboarding.', turnIds: ['2'] },
      { kind: 'action', text: 'Confirm coverage with the support team by Tuesday.', turnIds: ['2'] },
    ],
  },
};

import { Directory, File, Paths } from 'expo-file-system';
import { openDatabaseSync } from 'expo-sqlite';
import type { Meeting } from './model';
import { earlierSample, sample } from './sample';

let database: ReturnType<typeof openDatabaseSync> | undefined;

export type LocalProfile = { name: string; institute: string; email: string };

function db() {
  if (database) return database;
  const connection = openDatabaseSync('afterword.db');
  connection.execSync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS meetings (id TEXT PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS preferences (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS voice_profiles (name TEXT PRIMARY KEY COLLATE NOCASE, embedding TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS local_contacts (name TEXT PRIMARY KEY COLLATE NOCASE);
  `);
  connection.withTransactionSync(() => {
    if (connection.getFirstSync('SELECT value FROM preferences WHERE key = ?', 'seed_v1')) return;
    for (const meeting of [sample, earlierSample]) {
      connection.runSync('INSERT OR IGNORE INTO meetings VALUES (?, ?)', meeting.id, JSON.stringify(meeting));
    }
    connection.runSync('INSERT INTO preferences VALUES (?, ?)', 'seed_v1', '1');
  });
  database = connection;
  return connection;
}

export function audioFile(filename: string) {
  return new File(Paths.document, filename);
}

export function listMeetings() {
  const connection = db();
  return connection.getAllSync<{ data: string }>('SELECT data FROM meetings')
    .map(row => JSON.parse(row.data) as Meeting)
    .sort((a, b) => Number(!!a.sample) - Number(!!b.sample) || b.createdAt - a.createdAt);
}

export function saveMeeting(meeting: Meeting) {
  db().runSync('INSERT INTO meetings VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data',
    meeting.id, JSON.stringify(meeting));
}

export function recoverRecordings() {
  const referenced = new Set(listMeetings().map(meeting => meeting.filename));
  const locations = [
    Paths.document,
    new Directory(Paths.document, 'Audio'),
    new Directory(Paths.document, 'ExpoAudio'),
  ];
  for (const location of locations) {
    if (!location.exists) continue;
    for (const file of location.list()) {
      if (!(file instanceof File) || !/^meeting-[a-f0-9-]+\.m4a$/.test(file.name) ||
          referenced.has(file.name) || !file.size) continue;
      const target = audioFile(file.name);
      if (file.uri !== target.uri) {
        if (target.exists) file.delete();
        else file.move(target);
      }
      if (!target.exists || !target.size) continue;
      const id = file.name.slice(8, -4);
      saveMeeting({
        id, filename: file.name, title: 'Recovered recording',
        createdAt: target.creationTime || Date.now(), duration: 0, speakerNames: {}, completed: [], references: [],
      });
      referenced.add(file.name);
    }
  }
}

export function removeMeeting(meeting: Meeting) {
  if (meeting.filename) {
    const file = audioFile(meeting.filename);
    if (file.exists) file.delete();
  }
  db().runSync('DELETE FROM meetings WHERE id = ?', meeting.id);
}

export function getProcessorUrl() {
  return db().getFirstSync<{ value: string }>('SELECT value FROM preferences WHERE key = ?', 'processor_url')?.value ?? '';
}

export function saveProcessorUrl(url: string) {
  db().runSync('INSERT INTO preferences VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    'processor_url', url);
}

export function getTranscriptionLanguage(): import('./model').TranscriptionLanguage {
  const value = db().getFirstSync<{ value: string }>('SELECT value FROM preferences WHERE key = ?', 'transcription_language')?.value;
  return value === 'en' || value === 'hi' ? value : 'auto';
}

export function saveTranscriptionLanguage(language: import('./model').TranscriptionLanguage) {
  db().runSync('INSERT INTO preferences VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    'transcription_language', language);
}

export function getLocalProfile(): LocalProfile | undefined {
  const value = db().getFirstSync<{ value: string }>('SELECT value FROM preferences WHERE key = ?', 'local_profile')?.value;
  if (!value) return undefined;
  try { return JSON.parse(value) as LocalProfile; } catch { return undefined; }
}

export function saveLocalProfile(profile: LocalProfile) {
  db().runSync('INSERT INTO preferences VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    'local_profile', JSON.stringify(profile));
}

export function isDeviceLockEnabled() {
  return db().getFirstSync<{ value: string }>('SELECT value FROM preferences WHERE key = ?', 'device_lock')?.value === '1';
}

export function setDeviceLockEnabled(enabled: boolean) {
  db().runSync('INSERT INTO preferences VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    'device_lock', enabled ? '1' : '0');
}

export function listContacts() {
  return db().getAllSync<{ name: string }>('SELECT name FROM local_contacts ORDER BY name COLLATE NOCASE').map(row => row.name);
}

export function saveContact(name: string) {
  const normalized = name.trim().replace(/\s+/g, ' ');
  if (!normalized || normalized.length > 60) throw new Error('Enter a name between 1 and 60 characters.');
  db().runSync('INSERT OR IGNORE INTO local_contacts (name) VALUES (?)', normalized);
  return listContacts();
}

export function listVoiceProfiles() {
  return db().getAllSync<{ name: string; embedding: string }>('SELECT name, embedding FROM voice_profiles')
    .map(row => ({ name: row.name, embedding: JSON.parse(row.embedding) as number[] }));
}

export function saveVoiceProfile(name: string, embedding: number[]) {
  db().runSync('INSERT OR REPLACE INTO voice_profiles VALUES (?, ?)', name, JSON.stringify(embedding));
}

export function deleteVoiceProfiles() {
  db().runSync('DELETE FROM voice_profiles');
}

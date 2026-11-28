import { File, Paths } from 'expo-file-system';
import { openDatabaseSync } from 'expo-sqlite';
import type { Meeting } from './model';
import { earlierSample, sample } from './sample';

let database: ReturnType<typeof openDatabaseSync> | undefined;

function db() {
  if (database) return database;
  const connection = openDatabaseSync('afterword.db');
  connection.execSync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS meetings (id TEXT PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS preferences (key TEXT PRIMARY KEY, value TEXT NOT NULL);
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
  for (const file of Paths.document.list()) {
    if (!(file instanceof File) || !/^meeting-[a-f0-9-]+\.m4a$/.test(file.name) ||
        referenced.has(file.name) || !file.size) continue;
    saveMeeting({
      id: file.name.slice(8, -4), filename: file.name, title: 'Recovered recording',
      createdAt: file.creationTime || Date.now(), duration: 0, speakerNames: {}, completed: [], references: [],
    });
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

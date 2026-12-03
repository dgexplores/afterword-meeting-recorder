import { Directory, File, Paths } from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';
import { getRandomBytes } from 'expo-crypto';
import { openDatabaseSync } from 'expo-sqlite';
import type { Meeting } from './model';
import { earlierSample, sample } from './sample';

let database: ReturnType<typeof openDatabaseSync> | undefined;
const databaseKeyStoreKey = 'afterword.database.encryption-key.v1';
const plaintextDatabaseName = 'afterword.db';
const encryptedDatabaseName = 'afterword-secure.db';

export type LocalProfile = { name: string; institute: string; email: string };

function removeDatabaseFiles(name: string) {
  const directory = new Directory(Paths.document, 'SQLite');
  for (const suffix of ['', '-wal', '-shm', '-journal']) {
    const file = new File(directory, `${name}${suffix}`);
    if (file.exists) file.delete();
  }
}

function sqlLiteral(value: string) {
  if (!/^[0-9a-f]{64}$/i.test(value)) throw new Error('The local database key is invalid.');
  return `'x${value}'`;
}

function encryptedDatabase(key: string) {
  const connection = openDatabaseSync(encryptedDatabaseName);
  try {
    connection.execSync(`PRAGMA key = ${sqlLiteral(key)};`);
    const cipher = connection.getFirstSync<{ cipher_version: string }>('PRAGMA cipher_version');
    if (!cipher?.cipher_version) {
      throw new Error('Encrypted local storage is unavailable in this app build. Your existing meetings were not changed.');
    }
    return connection;
  } catch (error) {
    connection.closeSync();
    throw error;
  }
}

function assertCipherSupport(key: string) {
  const connection = openDatabaseSync(':memory:');
  try {
    connection.execSync(`PRAGMA key = ${sqlLiteral(key)};`);
    const cipher = connection.getFirstSync<{ cipher_version: string }>('PRAGMA cipher_version');
    if (!cipher?.cipher_version) {
      throw new Error('Encrypted local storage is unavailable in this app build. Your existing meetings were not changed.');
    }
  } finally {
    connection.closeSync();
  }
}

function migratePlaintextDatabase(key: string) {
  const sqliteDirectory = new Directory(Paths.document, 'SQLite');
  const legacy = new File(sqliteDirectory, plaintextDatabaseName);
  if (!legacy.exists) return;
  const targetFile = new File(sqliteDirectory, encryptedDatabaseName);
  const targetPath = targetFile.uri.replace(/^file:\/\//, '').replace(/'/g, "''");
  const source = openDatabaseSync(plaintextDatabaseName);
  let encrypted: ReturnType<typeof openDatabaseSync> | undefined;
  try {
    source.execSync('PRAGMA wal_checkpoint(TRUNCATE);');
    const oldMeetings = source.getAllSync<{ id: string; data: string }>('SELECT id, data FROM meetings ORDER BY id');
    const oldPreferences = source.getAllSync<{ key: string; value: string }>('SELECT key, value FROM preferences ORDER BY key');
    const oldContacts = source.getAllSync<{ name: string }>('SELECT name FROM local_contacts ORDER BY name COLLATE NOCASE');
    if (targetFile.exists) targetFile.delete();
    source.execSync(`ATTACH DATABASE '${targetPath}' AS encrypted KEY ${sqlLiteral(key)}; SELECT sqlcipher_export('encrypted'); DETACH DATABASE encrypted;`);
    source.closeSync();
    encrypted = encryptedDatabase(key);
    const tables = encrypted.getFirstSync<{ count: number }>(
      "SELECT count(*) AS count FROM sqlite_master WHERE type = 'table' AND name IN ('meetings', 'preferences', 'local_contacts')",
    );
    if (!tables || tables.count !== 3) throw new Error('The encrypted meeting library could not be verified.');
    const newMeetings = encrypted.getAllSync<{ id: string; data: string }>('SELECT id, data FROM meetings ORDER BY id');
    const newPreferences = encrypted.getAllSync<{ key: string; value: string }>('SELECT key, value FROM preferences ORDER BY key');
    const newContacts = encrypted.getAllSync<{ name: string }>('SELECT name FROM local_contacts ORDER BY name COLLATE NOCASE');
    if (JSON.stringify(oldMeetings) !== JSON.stringify(newMeetings) ||
        JSON.stringify(oldPreferences) !== JSON.stringify(newPreferences) ||
        JSON.stringify(oldContacts) !== JSON.stringify(newContacts)) {
      throw new Error('The encrypted meeting library did not preserve all meetings, settings, and contacts.');
    }
    encrypted.closeSync();
    encrypted = undefined;
    removeDatabaseFiles(plaintextDatabaseName);
  } catch (error) {
    try { source.closeSync(); } catch { /* Source may already be closed. */ }
    try { encrypted?.closeSync(); } catch { /* Preserve the original migration error. */ }
    removeDatabaseFiles(encryptedDatabaseName);
    throw error;
  }
}

function db() {
  if (database) return database;
  const sqliteDirectory = new Directory(Paths.document, 'SQLite');
  const encryptedFile = new File(sqliteDirectory, encryptedDatabaseName);
  const hasEncryptedDatabase = encryptedFile.exists;
  const legacyFile = new File(sqliteDirectory, plaintextDatabaseName);
  const hasLegacyDatabase = legacyFile.exists;
  let key = SecureStore.getItem(databaseKeyStoreKey, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
  if (!key) {
    if (hasEncryptedDatabase) {
      throw new Error('The key for your encrypted meeting library is unavailable. The library was not changed.');
    }
    key = Array.from(getRandomBytes(32), byte => byte.toString(16).padStart(2, '0')).join('');
  }
  // Fail before writing a key or touching a plaintext library if this native
  // build cannot open SQLCipher (for example, an unsigned iOS Simulator app).
  assertCipherSupport(key);
  if (!hasEncryptedDatabase && !hasLegacyDatabase) {
    SecureStore.setItem(databaseKeyStoreKey, key, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  }
  if (hasEncryptedDatabase && !hasLegacyDatabase) {
    const connection = encryptedDatabase(key);
    try {
      connection.getFirstSync('SELECT count(*) FROM sqlite_master');
    } catch {
      connection.closeSync();
      throw new Error('The key could not unlock your encrypted meeting library. The library was not changed.');
    }
    connection.closeSync();
  }
  if (hasLegacyDatabase && !SecureStore.getItem(databaseKeyStoreKey)) {
    SecureStore.setItem(databaseKeyStoreKey, key, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  }
  migratePlaintextDatabase(key);
  const connection = encryptedDatabase(key);
  connection.execSync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS meetings (id TEXT PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS preferences (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS local_contacts (name TEXT PRIMARY KEY COLLATE NOCASE);
  `);
  // Remove legacy cross-meeting voice embeddings. This pilot does not collect
  // or retain voice profiles; deleting the table drops the sensitive records.
  connection.execSync('DROP TABLE IF EXISTS voice_profiles;');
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

function purgeAbandonedTemporaryArtifacts() {
  try {
    const entries = Paths.cache.list();
    for (const entry of entries) {
      // Transcription audio and selected-text exports are intentionally temporary.
      // A prior process can be killed before its finally block deletes them.
      const name = entry.name;
      if (/^afterword-[a-z0-9-]+-16k\.wav$/i.test(name) ||
          /^Afterword-[a-z0-9_-]+-(?:brief|actions|transcript)\.txt$/i.test(name) ||
          /^afterword-offline-smoke-result\.txt$/i.test(name)) {
        try {
          const file = new File(Paths.cache, name);
          if (file.exists) file.delete();
        } catch { /* Cache cleanup must not prevent opening the library. */ }
      }
    }
  } catch { /* Cache cleanup is best effort and must not block opening the library. */ }
}

export function recoverRecordings() {
  purgeAbandonedTemporaryArtifacts();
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

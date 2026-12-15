import { Directory, File, Paths } from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';
import { getRandomBytes } from 'expo-crypto';
import { openDatabaseSync } from 'expo-sqlite';
import { assertEncryptedAudio, encryptAudioFile, removeDecryptedAudioCache } from './secureAudio';
import type { Meeting } from './model';
import { earlierSample, sample } from './sample';
import { parseRetentionDays } from './retention.mjs';
import { isTemporaryArtifact } from './temporaryArtifacts.mjs';

let database: ReturnType<typeof openDatabaseSync> | undefined;
const databaseKeyStoreKey = 'afterword.database.encryption-key.v1';
const plaintextDatabaseName = 'afterword.db';
const encryptedDatabaseName = 'afterword-secure.db';
const databaseFileSuffixes = ['', '-wal', '-shm', '-journal'];

export type LocalProfile = { name: string };
let recordingRecovery: Promise<string | undefined> | undefined;

function removeDatabaseFiles(name: string) {
  const directory = new Directory(Paths.document, 'SQLite');
  for (const suffix of databaseFileSuffixes) {
    const file = new File(directory, `${name}${suffix}`);
    if (file.exists) file.delete();
  }
}

function databaseFileState(name: string) {
  const directory = new Directory(Paths.document, 'SQLite');
  const files = databaseFileSuffixes.map(suffix => new File(directory, `${name}${suffix}`));
  return { mainExists: files[0].exists, anyExists: files.some(file => file.exists) };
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
    connection.execSync('PRAGMA secure_delete = ON;');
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

function assertDatabaseCopiesMatch(
  oldMeetings: Array<{ id: string; data: string }>,
  oldPreferences: Array<{ key: string; value: string }>,
  oldContacts: Array<{ name: string }>,
  encrypted: ReturnType<typeof openDatabaseSync>,
) {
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
    throw new Error('The encrypted and older meeting libraries do not match. Both copies were kept so no meeting data is overwritten. Contact support before continuing.');
  }
}

function migratePlaintextDatabase(key: string) {
  const sqliteDirectory = new Directory(Paths.document, 'SQLite');
  const legacyState = databaseFileState(plaintextDatabaseName);
  if (!legacyState.anyExists) return;
  if (!legacyState.mainExists) {
    throw new Error('The older meeting database is missing but SQLite recovery files remain. They were kept unchanged; contact support before continuing.');
  }
  const targetFile = new File(sqliteDirectory, encryptedDatabaseName);
  const targetState = databaseFileState(encryptedDatabaseName);
  if (targetState.anyExists && !targetState.mainExists) {
    throw new Error('The encrypted meeting database is missing but SQLite recovery files remain. Both database copies were kept unchanged; contact support before continuing.');
  }
  const encryptedAlreadyExists = targetState.mainExists;
  const targetPath = targetFile.uri.replace(/^file:\/\//, '').replace(/'/g, "''");
  const source = openDatabaseSync(plaintextDatabaseName);
  let encrypted: ReturnType<typeof openDatabaseSync> | undefined;
  let migrationCreatedEncryptedFile = false;
  try {
    source.execSync('PRAGMA wal_checkpoint(TRUNCATE);');
    const oldMeetings = source.getAllSync<{ id: string; data: string }>('SELECT id, data FROM meetings ORDER BY id');
    const oldPreferences = source.getAllSync<{ key: string; value: string }>('SELECT key, value FROM preferences ORDER BY key');
    const oldContacts = source.getAllSync<{ name: string }>('SELECT name FROM local_contacts ORDER BY name COLLATE NOCASE');
    if (encryptedAlreadyExists) {
      // A prior launch may have been interrupted after SQLCipher export but
      // before the plaintext database was removed. Validate both copies and
      // keep the encrypted copy intact; never replace an existing database.
      encrypted = encryptedDatabase(key);
      assertDatabaseCopiesMatch(oldMeetings, oldPreferences, oldContacts, encrypted);
      encrypted.closeSync();
      encrypted = undefined;
      source.closeSync();
      removeDatabaseFiles(plaintextDatabaseName);
      return;
    }

    migrationCreatedEncryptedFile = true;
    source.execSync(`ATTACH DATABASE '${targetPath}' AS encrypted KEY ${sqlLiteral(key)}; SELECT sqlcipher_export('encrypted'); DETACH DATABASE encrypted;`);
    source.closeSync();
    encrypted = encryptedDatabase(key);
    assertDatabaseCopiesMatch(oldMeetings, oldPreferences, oldContacts, encrypted);
    encrypted.closeSync();
    encrypted = undefined;
    removeDatabaseFiles(plaintextDatabaseName);
  } catch (error) {
    try { source.closeSync(); } catch { /* Source may already be closed. */ }
    try { encrypted?.closeSync(); } catch { /* Preserve the original migration error. */ }
    if (migrationCreatedEncryptedFile) removeDatabaseFiles(encryptedDatabaseName);
    throw error;
  }
}

function db() {
  if (database) return database;
  const sqliteDirectory = new Directory(Paths.document, 'SQLite');
  const encryptedFile = new File(sqliteDirectory, encryptedDatabaseName);
  const encryptedState = databaseFileState(encryptedDatabaseName);
  const legacyFile = new File(sqliteDirectory, plaintextDatabaseName);
  const legacyState = databaseFileState(plaintextDatabaseName);
  if (encryptedState.anyExists && !encryptedState.mainExists) {
    throw new Error('The encrypted meeting database is missing but SQLite recovery files remain. The files were left unchanged; contact support before continuing.');
  }
  if (legacyState.anyExists && !legacyState.mainExists) {
    throw new Error('The older meeting database is missing but SQLite recovery files remain. The files were left unchanged; contact support before continuing.');
  }
  const hasEncryptedDatabase = encryptedFile.exists;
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
    CREATE TABLE IF NOT EXISTS pending_deletions (id TEXT PRIMARY KEY, requested_at INTEGER NOT NULL);
  `);
  // Remove legacy cross-meeting voice embeddings. This pilot does not collect
  // or retain voice profiles; deleting the table drops the sensitive records.
  connection.execSync('DROP TABLE IF EXISTS voice_profiles;');
  // Remote processing is not part of the device-only pilot. Clear the old
  // endpoint preference so no obsolete processor address remains on device.
  connection.runSync('DELETE FROM preferences WHERE key = ?', 'processor_url');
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

export async function encryptMeetingAudio(meeting: Meeting) {
  if (!meeting.filename) throw new Error('This meeting has no recording to protect.');
  if (meeting.filename.endsWith('.m4a.enc')) {
    await assertEncryptedAudio(audioFile(meeting.filename));
    return meeting;
  }
  const plaintext = audioFile(meeting.filename);
  const encryptedName = `${meeting.filename}.enc`;
  const encrypted = audioFile(encryptedName);
  await encryptAudioFile(plaintext, encrypted);
  const protectedMeeting = { ...meeting, filename: encryptedName };
  saveMeeting(protectedMeeting);
  if (plaintext.exists) plaintext.delete();
  return protectedMeeting;
}

function purgeAbandonedTemporaryArtifacts() {
  try {
    const entries = Paths.cache.list();
    for (const entry of entries) {
      // Transcription audio and selected-text exports are intentionally temporary.
      // A prior process can be killed before its finally block deletes them.
      const name = entry.name;
      if (isTemporaryArtifact(name)) {
        try {
          const file = new File(Paths.cache, name);
          if (file.exists) file.delete();
        } catch { /* Cache cleanup must not prevent opening the library. */ }
      }
    }
  } catch { /* Cache cleanup is best effort and must not block opening the library. */ }
}

function meetingAudioFiles(meetingId: string) {
  if (!/^[a-f0-9-]{16,64}$/i.test(meetingId)) return [];
  const base = `meeting-${meetingId}.m4a`;
  const names = [base, `${base}.enc`, `${base}.enc.partial`, `${base}.partial`];
  const locations = [
    Paths.document,
    new Directory(Paths.document, 'Audio'),
    new Directory(Paths.document, 'ExpoAudio'),
  ];
  return locations.flatMap(location => names.map(name => new File(location, name)));
}

function finishPendingMeetingDeletions() {
  const connection = db();
  const pending = connection.getAllSync<{ id: string }>('SELECT id FROM pending_deletions');
  const unresolved: string[] = [];
  for (const { id } of pending) {
    const files = meetingAudioFiles(id);
    let removed = true;
    for (const file of files) {
      try {
        if (file.exists) file.delete();
      } catch {
        removed = false;
      }
      if (file.exists) removed = false;
    }
    removeDecryptedAudioCache(id);
    if (removed) connection.runSync('DELETE FROM pending_deletions WHERE id = ?', id);
    else unresolved.push(id);
  }
  return unresolved;
}

async function recoverRecordingsOnce(): Promise<string | undefined> {
  purgeAbandonedTemporaryArtifacts();
  const pendingDeletions = finishPendingMeetingDeletions();
  const meetingsByFilename = new Map(listMeetings().filter(meeting => meeting.filename)
    .map(meeting => [meeting.filename!, meeting]));
  const pendingDeletionIds = new Set(db().getAllSync<{ id: string }>('SELECT id FROM pending_deletions').map(row => row.id.toLowerCase()));
  const locations = [
    Paths.document,
    new Directory(Paths.document, 'Audio'),
    new Directory(Paths.document, 'ExpoAudio'),
  ];
  const candidates: File[] = [];
  const testAudio = new RegExp('^meeting-test-[0-9]+-[0-9]+\\.m4a(?:\\.enc(?:\\.partial)?)?$', 'i');
  const abandonedEncryptedPartial = /^meeting-[a-f0-9-]+\.m4a\.enc\.partial$/i;
  for (const location of locations) {
    if (!location.exists) continue;
    for (const file of location.list()) {
      if (!(file instanceof File)) continue;
      if (abandonedEncryptedPartial.test(file.name)) {
        // The encryption flow leaves the plaintext source untouched until the
        // completed encrypted file is verified and its database reference saved.
        // An abandoned .partial is therefore always safe to discard on recovery.
        try { if (file.exists) file.delete(); } catch { /* Best-effort cleanup; keep recovering other files. */ }
        continue;
      }
      if (location.uri === Paths.document.uri && testAudio.test(file.name)) {
        if (file.exists) file.delete();
        continue;
      }
      if (/^meeting-[a-f0-9-]+\.m4a(?:\.enc)?$/i.test(file.name) && file.size) candidates.push(file);
    }
  }
  let recoveryIssue: unknown;
  let recoveredAfterInterruption = 0;
  for (const candidate of candidates) {
    if (!candidate.exists || !candidate.size) continue;
    const candidateId = candidate.name.match(/^meeting-([a-f0-9-]+)\.m4a(?:\.enc)?$/i)?.[1];
    if (candidateId && pendingDeletionIds.has(candidateId.toLowerCase())) continue;
    try {
      const encrypted = candidate.name.endsWith('.enc');
      const plaintextName = encrypted ? candidate.name.slice(0, -4) : candidate.name;
      const encryptedName = encrypted ? candidate.name : `${candidate.name}.enc`;
      const target = audioFile(encryptedName);
      let duplicateEncryptedFile = false;
      if (encrypted) {
        if (candidate.uri !== target.uri) {
          if (!target.exists) {
            await encryptAudioFile(candidate, candidate);
            await candidate.move(target);
          } else {
            // A matching ID alone does not prove these are the same recording.
            await encryptAudioFile(candidate, target);
            duplicateEncryptedFile = true;
          }
        }
        await assertEncryptedAudio(target);
      } else {
        await encryptAudioFile(candidate, target);
      }
      const plaintext = audioFile(plaintextName);
      if (plaintext.uri !== target.uri && plaintext.exists) {
        await encryptAudioFile(plaintext, target);
      }
      const meeting = meetingsByFilename.get(encryptedName) ?? meetingsByFilename.get(plaintextName);
      if (meeting) {
        if (meeting.filename !== encryptedName) {
          const updated = { ...meeting, filename: encryptedName };
          saveMeeting(updated);
          meetingsByFilename.delete(meeting.filename!);
          meetingsByFilename.set(encryptedName, updated);
        }
      } else {
        const id = candidate.name.match(/^meeting-([a-f0-9-]+)\.m4a(?:\.enc)?$/i)?.[1];
        if (!id) continue;
        const recovered: Meeting = {
          id, filename: encryptedName, title: 'Recovered recording', recoveredAfterInterruption: true,
          createdAt: target.creationTime || Date.now(), duration: 0, speakerNames: {}, completed: [], references: [],
        };
        saveMeeting(recovered);
        recoveredAfterInterruption += 1;
        meetingsByFilename.set(encryptedName, recovered);
      }
      if (duplicateEncryptedFile && candidate.exists) candidate.delete();
      if (plaintext.uri !== target.uri && plaintext.exists) plaintext.delete();
      if (!encrypted && candidate.uri !== plaintext.uri && candidate.exists) candidate.delete();
    } catch (error) {
      recoveryIssue ??= error;
    }
  }
  const notices: string[] = [];
  if (recoveredAfterInterruption) {
    notices.push(`Recovered ${recoveredAfterInterruption} recording${recoveredAfterInterruption === 1 ? '' : 's'} after Afterword closed unexpectedly. The capture may be incomplete; review it before sharing.`);
  }
  if (pendingDeletions.length) {
    notices.push(`Audio cleanup is still pending for ${pendingDeletions.length} deleted ${pendingDeletions.length === 1 ? 'meeting' : 'meetings'}. The library entries remain removed; Afterword will retry.`);
  }
  if (recoveryIssue) {
    const reason = recoveryIssue instanceof Error ? ` ${recoveryIssue.message}` : '';
    notices.push(`Some recordings could not be encrypted or verified.${reason} Their original files were kept, and the rest of your meeting library is available.`);
  }
  return notices.length ? notices.join(' ') : undefined;
}

export function recoverRecordings() {
  if (!recordingRecovery) {
    recordingRecovery = recoverRecordingsOnce().finally(() => { recordingRecovery = undefined; });
  }
  return recordingRecovery;
}

export function removeMeeting(meeting: Meeting) {
  const connection = db();
  connection.withTransactionSync(() => {
    connection.runSync('INSERT OR IGNORE INTO pending_deletions (id, requested_at) VALUES (?, ?)', meeting.id, Date.now());
    connection.runSync('DELETE FROM meetings WHERE id = ?', meeting.id);
  });
  const unresolved = finishPendingMeetingDeletions();
  return !unresolved.includes(meeting.id);
}

/** Remove every real meeting transactionally, preserving synthetic demo records and the local profile. */
export function removeAllMeetings() {
  const connection = db();
  const meetings = listMeetings().filter(meeting => !meeting.sample);
  connection.withTransactionSync(() => {
    for (const meeting of meetings) {
      connection.runSync('INSERT OR IGNORE INTO pending_deletions (id, requested_at) VALUES (?, ?)', meeting.id, Date.now());
      connection.runSync('DELETE FROM meetings WHERE id = ?', meeting.id);
    }
  });
  const removedIds = new Set(meetings.map(meeting => meeting.id.toLowerCase()));
  const unresolved = finishPendingMeetingDeletions().filter(id => removedIds.has(id.toLowerCase()));
  return { deleted: meetings.length, pendingAudioCleanup: unresolved.length };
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
  let parsed: unknown;
  try { parsed = JSON.parse(value); } catch {
    db().runSync('DELETE FROM preferences WHERE key = ?', 'local_profile');
    db().execSync('PRAGMA wal_checkpoint(TRUNCATE);');
    return undefined;
  }
  if (!parsed || typeof parsed !== 'object' || typeof (parsed as { name?: unknown }).name !== 'string') {
    db().runSync('DELETE FROM preferences WHERE key = ?', 'local_profile');
    db().execSync('PRAGMA wal_checkpoint(TRUNCATE);');
    return undefined;
  }
  const profile = { name: (parsed as { name: string }).name };
  if (value !== JSON.stringify(profile)) {
    // Earlier builds collected unused institute/email fields. Keep only the
    // device label and checkpoint the obsolete values out of the WAL.
    db().runSync('UPDATE preferences SET value = ? WHERE key = ?', JSON.stringify(profile), 'local_profile');
    db().execSync('PRAGMA wal_checkpoint(TRUNCATE);');
  }
  return profile;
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

export function getRetentionDays() {
  const value = db().getFirstSync<{ value: string }>('SELECT value FROM preferences WHERE key = ?', 'retention_days')?.value;
  return value ? parseRetentionDays(value) : undefined;
}

export function saveRetentionDays(days: number | undefined) {
  if (days === undefined) {
    db().runSync('DELETE FROM preferences WHERE key = ?', 'retention_days');
    return;
  }
  if (parseRetentionDays(String(days)) !== days) throw new Error('Enter a valid retention period in days.');
  db().runSync('INSERT INTO preferences VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    'retention_days', String(days));
}

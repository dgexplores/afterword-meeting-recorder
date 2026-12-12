# Afterword local data lifecycle

This describes the current private pilot behavior. It is an engineering reference, not an institute retention policy.

## Data and key locations

| Data | Current location and protection | Recovery or deletion behavior |
| --- | --- | --- |
| Device display name, meeting titles, transcript turns, briefs, follow-ups, contacts, preferences, participant roster, and the recorder's local notice-confirmation timestamp | SQLCipher database in the app's private documents area. Its random key is stored in platform SecureStore with `WHEN_UNLOCKED_THIS_DEVICE_ONLY`. The timestamp records only that the device user checked the recorder confirmation; it is not participant-level consent evidence or a signed consent record. | Meeting deletion uses a SQLCipher tombstone and removes the library row transactionally before cleaning audio. If file cleanup is interrupted, startup retries and skips those files during orphan recovery, so a deleted meeting is not re-created. The app has no full-library backup, export or restore. The key is device-bound; this is not account recovery. Legacy profile institute/email fields are discarded on load; only the name shown in the device greeting is retained. |
| Active, paused, or not-yet-encrypted recording | The native recorder writes a plaintext `.m4a` in the app-private Documents area. On iOS, Afterword applies `NSFileProtectionCompleteUntilFirstUserAuthentication` to the recording file before capture starts. Android relies on app sandboxing and device file-based encryption. Afterword's AES-GCM file encryption starts only after recording is finalized. | If the app stops before save completes, startup recovery finds the app-owned recording and attempts encryption while preserving the source. Until that succeeds, the source remains plaintext at the app layer; iOS data protection, Android file-based encryption, and device controls still apply. |
| Saved meeting audio | App-private documents as authenticated AES-GCM chunks. A distinct random key is stored in SecureStore with `WHEN_UNLOCKED_THIS_DEVICE_ONLY`. | Deleting a meeting removes its encrypted and legacy plaintext recording files plus matching decrypted cache copies. Interrupted encryption is recovered at startup while preserving the source recording. |
| Audio temporarily needed for playback or processing | Decrypted copies in app cache; WAV conversion is also kept in app cache. | Normal completion cleans temporary files. Startup cleanup removes recognized abandoned cache files. OS process termination may leave cache files until the next app launch or OS cache eviction. |
| Explicitly shared brief, transcript, action list, or team handoff | A temporary plain-text export is written in app cache and handed to the operating-system share sheet; the selected destination may retain a copy outside Afterword. | Afterword removes the temporary export when sharing returns and startup cleanup removes abandoned brief, transcript, action, and handoff exports. This is an explicit disclosure and is not a full meeting backup. Afterword cannot revoke copies saved by another app or person. |
| Speech and speaker models | Bundled in the app and installed into app-private storage. | Models can be reinstalled from the app bundle; they do not contain meeting data. |

## Backup boundary

Android disables automatic app-data backup. The iOS build excludes the app's documents directory from ordinary backup and disables file sharing. Platform backup exclusion is best-effort behavior, not proof that every device or prior backup contains no meeting data. The device-bound SecureStore keys are not designed to migrate to another phone.

The current pilot has no full-library encrypted archive, restore flow, cross-device sync, institute identity, remote deletion, or account recovery. Loss, reset, app-data removal, SecureStore/key loss, or movement to another phone can make saved encrypted data inaccessible. Selective text sharing may preserve chosen notes, subject to institute policy, but it does not preserve audio or an importable Afterword meeting.

## Deletion boundary

The app records a deletion tombstone and removes the meeting row in a single SQLCipher transaction, then deletes the associated recording files and recognizable decrypted cache files. If file cleanup fails or the process stops, the marker remains for startup retry and prevents audio recovery from re-adding the deleted meeting. Startup reports when any cleanup marker remains. Normal filesystem deletion is not a cryptographic-erasure guarantee for flash storage, OS snapshots, previously created device backups, share destinations, or copies made outside the app. Institute retention and deletion rules must account for those boundaries. Deletion of an iOS recording also removes its per-file protection attribute with the file; Android and iOS device encryption remain OS controls rather than Afterword-managed cryptographic erasure.

## Pilot decision needed before real-meeting use

The selected prototype policy is device-only: there is no backup or restore path in this pilot. The institute still needs to approve that policy before real-meeting use. Any later recovery design needs institute-approved key custody, participant notice, retention, authorized restore roles, lost-device response, verification on physical Android/iOS devices, and a tested deletion policy. Do not invent or distribute a recovery key outside that approval.

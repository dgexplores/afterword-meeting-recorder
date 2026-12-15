# Afterword 1.2.26 pilot candidate notes

This is an engineering preview for synthetic-data evaluation. It is not approved for real institute meetings, general distribution, or production use. Android and iOS candidate artifacts were built locally and passed static verification; neither was launched.

## What's new

- Meeting deletion writes a durable SQLCipher marker and removes the meeting row transactionally before deleting audio.
- If cleanup is interrupted, startup retries it and avoids re-importing the deleted meeting from leftover recording files.
- The meeting disappears from the list immediately. If file cleanup is still pending, the app displays that state instead of implying deletion is complete.
- The current USB install helper checks the exact v1.2.26 APK checksum and signing certificate before attempting an in-place update. It refuses emulator and Wi-Fi ADB targets.

## Known limits

- No real Android or iPhone runtime validation was performed. No emulator or simulator was launched.
- iPhoneOS ARM64 compiles without signing; no installable iPhone build is available.
- Hosted checks remain blocked before job startup by the GitHub account billing/spending-limit status.
- Organization login, roles, shared workspace, centralized retention/deletion, backup/restore, remote revocation, and cross-device sync are not implemented. The pilot data policy is device-only.
- Speech quality is not established for representative institute English, Hindi, Hinglish, accents, noise, or long-meeting recordings.
- The institute has not approved consent, retention/deletion, model rights, distribution, or incident procedures.

See [candidate evidence](CANDIDATE_1.2.26.md) and [organization readiness gates](PRODUCTION_READINESS.md).

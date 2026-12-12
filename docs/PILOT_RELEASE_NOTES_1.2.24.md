# Afterword 1.2.24 pilot candidate notes

This is an engineering preview for synthetic-data evaluation. It is not approved for real institute meetings, general distribution, or production use. The matching Android APK and iOS Simulator archive built locally and passed pinned static verification; neither was launched.

## What's new

- Hardened legacy database migration after interruption. When both the old plaintext and encrypted local databases exist, Afterword compares the meeting, preference, and participant-contact records before removing either copy.
- If both copies do not match or the encrypted copy cannot be opened, migration stops and preserves both files for recovery rather than replacing data.

## Known limits

- No real Android or iPhone runtime validation was performed. No emulator or simulator was launched.
- iPhoneOS arm64 compiles without signing, but no installable iPhone package is available.
- Hosted checks are blocked before job startup by the GitHub account billing/spending-limit status.
- Organization login, roles, shared workspace, central deletion, backup/restore, remote revocation, and cross-device sync are not implemented. The pilot data policy is device-only.
- Speech quality is not established for representative institute English, Hindi, Hinglish, accents, noise, or long recordings.
- The institute has not approved consent, retention/deletion, model rights, distribution, or incident procedures.

See [candidate evidence and checksums](CANDIDATE_1.2.24.md) and [organization readiness gates](PRODUCTION_READINESS.md).

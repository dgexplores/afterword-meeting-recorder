# Afterword 1.2.25 pilot candidate notes

This is an engineering preview for synthetic-data evaluation. It is not approved for real institute meetings, general distribution, or production use. Android and iOS candidate artifacts were built locally and passed pinned static verification; neither was launched.

## What's new

- Recovery detects orphaned SQLite WAL, SHM, and journal sidecars for both database names. It stops and preserves those files when the main database is missing, rather than initializing a new library over uncertain data.
- Retains the v1.2.24 behavior that compares coexisting plaintext and encrypted database copies and refuses to overwrite either when their contents differ.

## Known limits

- No real Android or iPhone runtime validation was performed. No emulator or simulator was launched.
- iPhoneOS arm64 compiles without signing, but no installable iPhone package is available.
- Hosted checks remain blocked before job startup by the GitHub account billing/spending-limit status.
- Organization login, roles, shared workspace, central deletion, backup/restore, remote revocation, and cross-device sync are not implemented. The pilot data policy is device-only.
- Speech quality is not established for representative institute English, Hindi, Hinglish, accents, noise, or long-meeting recordings.
- The institute has not approved consent, retention/deletion, model rights, distribution, or incident procedures.

See [candidate evidence](CANDIDATE_1.2.25.md) and [organization readiness gates](PRODUCTION_READINESS.md).

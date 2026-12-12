# Afterword 1.2.31 pilot candidate notes

This is an engineering preview for synthetic-data evaluation. It is not approved for real institute meetings, general distribution, or production use.

## What's new

- Selected-text exports from recordings recovered after an unexpected app close stay disabled until the user self-attests to listening to the recovered audio and checking the transcript; Afterword does not verify playback.
- The meeting list and detail view persistently mark recovered recordings for review, and startup reports recovered items.
- Startup cleanup removes abandoned team-handoff exports from cache after a process interruption during sharing.

## Known limits

- No real Android or iPhone runtime validation was performed. No emulator or simulator was launched.
- iPhoneOS ARM64 compiles without signing; no installable iPhone build is available.
- Hosted checks remain blocked before job startup by the GitHub account billing/spending-limit status.
- Organization login, roles, shared workspace, centralized retention/deletion, backup/restore, remote revocation, and cross-device sync are not implemented. The pilot data policy is device-only.
- Speech quality is not established for representative institute English, Hindi, Hinglish, accents, noise, or long-meeting recordings.
- The institute has not approved consent, retention/deletion, model rights, distribution, or incident procedures.

See [candidate evidence](CANDIDATE_1.2.31.md) and [organization readiness gates](PRODUCTION_READINESS.md).

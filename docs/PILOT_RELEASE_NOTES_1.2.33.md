# Afterword 1.2.33 pilot candidate notes

This is an engineering preview for synthetic-data evaluation. It is not approved for real institute meetings, general distribution, or production use.

## What's new

- Shared modal sheets now expose modal isolation semantics to VoiceOver. Device testing is still required for focus isolation, focus return, and TalkBack behavior.
- Android distribution uses a universal APK that includes the bundled ABIs.
- Profile & privacy now provides an explicit bulk-delete action for saved meetings, with a persistent retry warning for audio files that could not be removed immediately.
- Retains persistent review warnings and export gating for audio recovered after an unexpected app close.

## Known limits

- No real Android or iPhone runtime validation was performed. No emulator or simulator was launched.
- iPhoneOS ARM64 compiles without signing; no installable iPhone build is available.
- Hosted checks remain blocked before job startup by the GitHub account billing/spending-limit status.
- Organization login, roles, shared workspace, centralized retention/deletion, backup/restore, remote revocation, and cross-device sync are not implemented. The pilot data policy is device-only.
- Speech quality is not established for representative institute English, Hindi, Hinglish, accents, noise, or long-meeting recordings.
- The institute has not approved consent, retention/deletion, model rights, distribution, or incident procedures.

See [candidate evidence](CANDIDATE_1.2.33.md) and [organization readiness gates](PRODUCTION_READINESS.md).

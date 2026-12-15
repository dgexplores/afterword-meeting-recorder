# Afterword 1.2.32 engineering candidate

**Status:** engineering candidate for synthetic-data demonstration and supervised technical review. It is not approved for real institute meetings or production deployment.

## Changes

- The shared modal sheet now sets `accessibilityViewIsModal` to keep VoiceOver navigation within the active sheet. This is a source-level accessibility improvement; VoiceOver/TalkBack focus behavior has not been verified on devices.
- Retains v1.2.31 persistent recovery review warnings and the export gate requiring user self-attestation before recovered audio/notes can be shared.
- Retains startup cleanup for abandoned handoff exports, crash-recoverable meeting deletion, and device-only storage.

- Provide a universal Android APK that includes all bundled Android ABIs.

## Build and verification evidence

- Source version: 1.2.32; Android versionCode 45; iOS build 45.
- Local build and static verification evidence is recorded in [build provenance](BUILD_PROVENANCE_1.2.32.md).
- Android and iOS artifacts are for synthetic-data demonstrations only. Neither was installed or launched. No emulator or simulator was launched. Automated tests were not run.
- Artifacts are in `dist/afterword-v1.2.32-engineering-candidate/` and `~/Downloads/`. Run `tools/verify-v1.2.32-artifacts.sh` before transfer.

## Open organization gates

Institute approval for consent, retention/deletion, model rights, distribution, and incident response; physical Android and iPhone validation; Apple signing for an iPhone build; hosted CI or an approved equivalent; and Android signing-key escrow remain open. This pilot remains device-only: it has no organization login, roles, shared workspace, server authorization, central deletion, backup/restore, remote revocation, or cross-device sync. See [production readiness](PRODUCTION_READINESS.md) and the [institute pilot pack](ORG_PILOT_READINESS.md).

# Afterword 1.2.33 engineering candidate

**Status:** engineering candidate for synthetic-data demonstration and supervised technical review. It is not approved for real institute meetings or production deployment.

## Changes

- The shared modal sheet now sets `accessibilityViewIsModal` to keep VoiceOver navigation within the active sheet. This is a source-level accessibility improvement; VoiceOver/TalkBack focus behavior has not been verified on devices.
- Retains v1.2.31 persistent recovery review warnings and the export gate requiring user self-attestation before recovered audio/notes can be shared.
- Retains startup cleanup for abandoned handoff exports, crash-recoverable meeting deletion, and device-only storage.
- Adds a confirmed bulk-delete control for all saved meetings. It preserves synthetic samples and the local profile, uses durable audio-deletion tombstones, and reports cleanup that must retry.

- The universal Android APK includes all bundled Android ABIs and passed static verification.

## Build and verification evidence

- Source version: 1.2.33; Android versionCode 46; iOS build 46.
- TypeScript typecheck, Expo public-config validation, Expo Doctor (20/20), full dependency audit including development dependencies (0 vulnerabilities), native builds, and static artifact verification passed. All 9 automated tests passed; the local release build script and GitHub workflow both run them.
- The v1.2.33 Android and iOS Simulator artifacts contain the bulk-delete feature. No emulator or simulator was launched. After the source snapshot was built, all 9 existing automated tests passed.
- Artifacts are in `dist/afterword-v1.2.33-engineering-candidate/` and `~/Downloads/`. Run `tools/verify-v1.2.33-artifacts.sh` before transfer.

## Open organization gates

Institute approval for consent, retention/deletion, model rights, distribution, and incident response; physical Android and iPhone validation; Apple signing for an iPhone build; hosted CI or an approved equivalent; and Android signing-key escrow remain open. This pilot remains device-only: it has no organization login, roles, shared workspace, server authorization, central deletion, backup/restore, remote revocation, or cross-device sync. See [production readiness](PRODUCTION_READINESS.md) and the [institute pilot pack](ORG_PILOT_READINESS.md).

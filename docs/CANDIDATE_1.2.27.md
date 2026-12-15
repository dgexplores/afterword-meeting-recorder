# Afterword 1.2.27 engineering candidate

**Status:** engineering candidate for synthetic-data demonstration and supervised technical review. It is not approved for real institute meetings or production deployment.

## Changes

- Startup now reports if files belonging to already-deleted meetings could not yet be removed. The library entries stay deleted, tombstones remain durable, and startup retries cleanup later.
- The previous v1.2.26 deletion fix remains: meeting removal records a SQLCipher tombstone and removes the meeting row transactionally before audio cleanup; orphaned-recording recovery does not re-add tombstoned audio.

## Build and verification evidence

- Source version: 1.2.27; Android versionCode 40; iOS build 40.
- Local build: Expo Doctor, TypeScript typecheck, production dependency audit, platform compilation, and static artifact verification results are recorded in [build provenance](BUILD_PROVENANCE_1.2.27.md).
- Android and iOS artifacts are for synthetic-data demonstrations only and were not installed or launched. No emulator or simulator was launched. Automated tests were not run.
- Artifacts are in `dist/afterword-v1.2.27-engineering-candidate/` and `~/Downloads/`. Run `tools/verify-v1.2.27-artifacts.sh` before transfer.

## Open organization gates

Institute approval for consent, retention/deletion, model rights, distribution, and incident response; physical Android and iPhone validation; Apple signing for an iPhone build; hosted CI or an approved equivalent; and Android signing-key escrow remain open. This pilot remains device-only: it has no organization login, roles, shared workspace, server authorization, central deletion, backup/restore, remote revocation, or cross-device sync. See [production readiness](PRODUCTION_READINESS.md) and the [institute pilot pack](ORG_PILOT_READINESS.md).

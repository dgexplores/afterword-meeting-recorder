# Afterword 1.2.28 engineering candidate

**Status:** engineering candidate for synthetic-data demonstration and supervised technical review. It is not approved for real institute meetings or production deployment.

## Changes

- Raised undersized interactive controls to at least 48 points: icon buttons, meeting detail tabs, action checkboxes, closeout review targets, source-time chips, minute navigation, and inline follow-up links.
- Retained the v1.2.27 startup warning and retry behavior for pending audio cleanup after a meeting is deleted.

## Build and verification evidence

- Source version: 1.2.28; Android versionCode 41; iOS build 41.
- Local build and static verification results are recorded in [build provenance](BUILD_PROVENANCE_1.2.28.md).
- Android and iOS artifacts are for synthetic-data demonstrations only and were not installed or launched. No emulator or simulator was launched. Automated tests were not run.
- Artifacts are in `dist/afterword-v1.2.28-engineering-candidate/` and `~/Downloads/`. Run `tools/verify-v1.2.28-artifacts.sh` before transfer.

## Open organization gates

Institute approval for consent, retention/deletion, model rights, distribution, and incident response; physical Android and iPhone validation; Apple signing for an iPhone build; hosted CI or an approved equivalent; and Android signing-key escrow remain open. This pilot remains device-only: it has no organization login, roles, shared workspace, server authorization, central deletion, backup/restore, remote revocation, or cross-device sync. See [production readiness](PRODUCTION_READINESS.md) and the [institute pilot pack](ORG_PILOT_READINESS.md).

# Afterword 1.2.30 engineering candidate

**Status:** engineering candidate for synthetic-data demonstration and supervised technical review. It is not approved for real institute meetings or production deployment.

## Changes

- Orphaned audio recovered after an unexpected app close is marked persistently as **Review recovery** on the meeting list and detail screen. Startup also reports the recovery and warns that audio may be incomplete before the user shares it.
- Startup cleanup removes abandoned team-handoff exports from cache after a process interruption during sharing.
- Retains the prior candidate's 48-point touch targets and crash-recoverable meeting deletion.

## Build and verification evidence

- Source version: 1.2.30; Android versionCode 43; iOS build 43.
- Local build and static verification results are recorded in [build provenance](BUILD_PROVENANCE_1.2.30.md).
- Android and iOS artifacts are for synthetic-data demonstrations only and were not installed or launched. No emulator or simulator was launched. Automated tests were not run.
- Artifacts are in `dist/afterword-v1.2.30-engineering-candidate/` and `~/Downloads/`. Run `tools/verify-v1.2.30-artifacts.sh` before transfer.

## Open organization gates

Institute approval for consent, retention/deletion, model rights, distribution, and incident response; physical Android and iPhone validation; Apple signing for an iPhone build; hosted CI or an approved equivalent; and Android signing-key escrow remain open. This pilot remains device-only: it has no organization login, roles, shared workspace, server authorization, central deletion, backup/restore, remote revocation, or cross-device sync. See [production readiness](PRODUCTION_READINESS.md) and the [institute pilot pack](ORG_PILOT_READINESS.md).

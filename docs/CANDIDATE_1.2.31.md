# Afterword 1.2.31 engineering candidate

**Status:** engineering candidate for synthetic-data demonstration and supervised technical review. It is not approved for real institute meetings or production deployment.

## Changes

- Recordings recovered after an unexpected app close remain marked for review. Selected-text exports are blocked until the user self-attests to listening to the recovery and checking the transcript; Afterword does not independently verify those actions.
- Startup reports orphaned recording recovery and warns that audio may be incomplete.
- Startup cleanup removes abandoned team-handoff exports from cache after a process interruption during sharing.
- Retains prior candidates' 48-point touch targets, crash-recoverable meeting deletion, and corrected USB installer version pinning.

## Build and verification evidence

- Source version: 1.2.31; Android versionCode 44; iOS build 44.
- Local build and static verification results are recorded in [build provenance](BUILD_PROVENANCE_1.2.31.md).
- Android and iOS artifacts are for synthetic-data demonstrations only and were not installed or launched. No emulator or simulator was launched. Automated tests were not run.
- Artifacts are in `dist/afterword-v1.2.31-engineering-candidate/` and `~/Downloads/`. Run `tools/verify-v1.2.31-artifacts.sh` before transfer.

## Open organization gates

Institute approval for consent, retention/deletion, model rights, distribution, and incident response; physical Android and iPhone validation; Apple signing for an iPhone build; hosted CI or an approved equivalent; and Android signing-key escrow remain open. This pilot remains device-only: it has no organization login, roles, shared workspace, server authorization, central deletion, backup/restore, remote revocation, or cross-device sync. See [production readiness](PRODUCTION_READINESS.md) and the [institute pilot pack](ORG_PILOT_READINESS.md).

# Verification status

## Current source: v1.2.18

Version 1.2.18 (Android versionCode 31 / iOS build 31) carries forward the one-minute local meeting closeout. It prompts review of the brief, follow-up ownership, and linked open actions; transcript edits clear confirmation and owner/action changes invalidate affected confirmations.

- Android Release APK built successfully from the current lock, signed with the pilot certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`, package `com.afterword.meetings`, versionName 1.2.18, versionCode 31. `apksigner` and `zipalign` passed. The release manifest omits `INTERNET`, `SYSTEM_ALERT_WINDOW`, and external-storage access; it declares `RECORD_AUDIO` and `POST_NOTIFICATIONS`. APK SHA-256: `6c2dc93e45664c9cce3e001bbfdd88f281435aeb7755feb95e71e940fb36b958`.
- Android API 28 emulator update from v1.2.17 succeeded in place. The first-install timestamp remained unchanged. Offline smoke passed: two-speaker English (24% WER, 131 timed words), short English (9% WER, 11 timed words), Hindi fixture (23% WER, 32 timed words), encrypted audio round-trip, abandoned partial recovery, deletion/cache cleanup. These are synthetic/read-speech emulator results, not meeting-quality or physical-phone evidence.
- iOS Release Simulator build from the current Expo 58.1.3 lock succeeded with local ad hoc signing and launched on iPhone 17 Simulator/iOS 27.2 to the meeting desk. Synthetic offline smoke passed: two-speaker English (15% WER, 128 timed words), short English (9% WER, 11 timed words), Hindi (23% WER, 1 review window), encrypted audio round-trip, abandoned partial recovery, and deletion/cache cleanup. The Hindi result currently has no word-level timestamps; the transcript is retained as one review window. Screenshot and result text are in `dist/afterword-v1.2.18-engineering-candidate/ios-simulator/`.
- Unsigned iPhoneOS arm64 Release compilation succeeded. It is not an installable iPhone app. Physical recording/playback, Apple team signing, and iPhone update/recovery checks remain outstanding.
- `npm run typecheck` and `npm test` passed (7/7). `bash -n` passed for the USB installer and Android smoke workflow. APK checksum manifest verified. `git diff --check` passed. Expo Doctor passed 20/20 and `npm audit --omit=dev` reported 0 vulnerabilities after SDK patch alignment.
- Current PR Actions run [48989298114](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/48989298114) failed before job steps began; the checks and offline-model-pack jobs have no steps or runner output, and all native build/smoke jobs were skipped. Hosted CI is still an open release gate.

## Organization gates

| Gate | Current state | Evidence needed to close it |
| --- | --- | --- |
| Android hardware | Only the API 28 emulator is currently visible to ADB. | Install in place on an institute phone; verify permissions, capture/playback, background/lock, interruptions, storage pressure, battery/thermal behavior, updates, and deletion. |
| iPhone hardware | No physical iPhone or Apple team signing identity is available. | Build with approved signing; install and check capture/playback, Keychain behavior, background/interruption recovery, deletion, accessibility, and update preservation. |
| Hosted CI | GitHub Actions was blocked before jobs started by account billing/spending restriction. | Restore the runner path and pass all PR checks, or approve a repeatable institute-run alternative. |
| Institute policy | Recording consent, retention, model/source rights, device access, and deployment are not approved. | Written institute approval for the device-only storage policy, participant notice/consent, deletion/backup boundaries, model notices, incident path, and supported distribution. |
| Speech quality | Synthetic English and one Hindi read-speech fixture only. | Evaluate consented English, Hindi, and Hinglish meetings with institute users on target hardware. Review transcript accuracy, speaker attribution, timings, heat, memory, and battery. |
| Organization features | No login, roles, central admin, shared meeting library, policy enforcement, remote deletion, backup/restore, or cross-device sync. | Decide whether device-only use meets the pilot. If shared use is required, approve identity/access, key custody, service hosting, audit, and data processing before adding them. |
| Signing custody | Android pilot key resides on the build Mac; Apple signing is not configured. | Institute owner confirms key custody and encrypted escrow; configure Apple signing and approved distribution if needed. |

Use this candidate for synthetic-data demonstrations and engineering review only. Do not describe it as production-ready or record real institute meetings until the gates above are closed. See [pilot readiness pack](ORG_PILOT_READINESS.md) for the operator checklist and quick start.

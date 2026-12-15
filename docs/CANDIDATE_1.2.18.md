# Afterword 1.2.18 engineering candidate

This is a private, local engineering candidate for institute review. Build products are gitignored; this version is not tagged, merged to `main`, or published.

## Verified

- Android Release APK: `com.afterword.meetings`, version 1.2.18, versionCode 31, signed with the established pilot certificate (SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`). APK SHA-256: `6c2dc93e45664c9cce3e001bbfdd88f281435aeb7755feb95e71e940fb36b958`. `apksigner` verification and `zipalign` passed. Release permissions include microphone and notifications, and omit Internet, external-storage, and overlay access.
- Android API 28 emulator: installed over v1.2.17 in place; package data and first-install timestamp were preserved. Synthetic offline smoke passed for English, Hindi, two speakers, word timings, encrypted audio round-trip, interrupted partial recovery, and deletion/cache cleanup.
- iOS Release Simulator app: rebuilt from the Expo 58.1.3 dependency lock, ad hoc signed for Simulator, installed as v1.2.18/build 31 on iPhone 17 Simulator/iOS 27.2, and launched to the meeting desk. Full synthetic offline smoke passed: English 15% WER/2 speakers/128 timed words, short English 9% WER/11 timed words, Hindi 23% WER/1 transcript window, encrypted-audio round-trip, interrupted partial recovery, and deletion/cache cleanup. Hindi currently lacks word-level alignment on iOS and is shown as one review window. Screenshots and result text are under `dist/afterword-v1.2.18-engineering-candidate/ios-simulator/`. This is a Simulator build, not an iPhone install.
- Unsigned iPhoneOS arm64 Release compilation succeeded with code signing disabled. It is a device-target compile check, not an installable iPhone package.
- `npm run typecheck`, `npm test` (7/7), shell syntax, SHA-256 manifest, `git diff --check`, Expo Doctor (20/20 after SDK patch alignment), and production dependency audit (0 vulnerabilities) passed. Android release build completed successfully.

Artifacts and logs are under `dist/afterword-v1.2.18-engineering-candidate/`. Android smoke evidence is in `android-api28-evidence/`. Native build logs and Simulator evidence are also kept there.

## Organization readiness boundary

This version adds a device-local one-minute closeout: review the brief, confirm follow-up owners, and revisit linked earlier actions. Transcript edits reset closeout state; owner/action changes invalidate affected confirmations. Meeting audio and notes remain encrypted and device-only. There is no organization identity, role management, central administration, shared library, remote backup, policy enforcement, or cross-device sync.

Use synthetic samples for demonstrations and supervised technical evaluation. Real meeting capture requires institute approval for consent, retention/deletion, participant access, incident handling, model/source rights, and device access. The current app cannot centrally enforce those policies.

## Still required before organization use

1. Institute sponsor approves the pilot scope, recording notice/consent, retention and deletion period, participant access, incident contact, device-management expectations, and supported deployment route.
2. Physical Android and iPhone checks cover recording, playback, interruptions, lock/background behavior, recovery, storage pressure, battery/thermal impact, accessibility, and update preservation.
3. Hosted CI is restored and passes, or the institute approves a repeatable alternative. Current PR run [48989298114](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/48989298114) failed before job steps began; GitHub provided no runner output, and the native build/smoke jobs were skipped.
4. Confirm that device-only records meet the institute workflow. If shared access is needed, approve identity, authorization, key custody, backup/restore, audit, hosting, and processing controls before implementation.
5. Confirm Android signing-key ownership and encrypted escrow; obtain Apple team signing and an institute-approved iOS install route if iPhone distribution is needed.
6. Evaluate consented representative English, Hindi, and Hinglish meeting audio with institute users. Current speech evidence is synthetic English and a Hindi read-speech fixture only.

See [pilot readiness](ORG_PILOT_READINESS.md), [production readiness](PRODUCTION_READINESS.md), and [verification](VERIFICATION.md). Do not use real meeting recordings until the institute closes its approval and device gates.

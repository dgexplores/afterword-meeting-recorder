# Afterword 1.2.10 engineering candidate

Version 1.2.10 is a private evaluation candidate. It updates the in-app model distribution warning and records the reported Hinglish training-corpus terms; it is not an institute-approved production release.

## Changes

- Speech settings now state that the bundled Hinglish fine-tune is not cleared for public, commercial, institute-wide, or app-store distribution.
- The generated offline model pack carries the same distribution boundary.
- [Model governance notes](MODEL_GOVERNANCE.md) inventory reported training sources, source-stated terms, and unresolved permission/revision questions.
- App version is 1.2.10; Android versionCode and iOS build number are 23.

## Local verification

- TypeScript typecheck passed; 4/4 server tests passed; Expo Doctor passed 20/20 checks; `npm audit --omit=dev` reported 0 vulnerabilities.
- The offline pack was regenerated from the pinned model inputs using Python 3.12 and pinned requirements. Size: 253,215,551 bytes; SHA-256: `4f189c27626593f26bd8c79137208b6ee5691b96507632f3bae469d3d78e7ac0`.
- Android Release APK built successfully with R8. It is 399 MiB, versionCode 23, and pilot-key signed with the established certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`. Android API 36 clean emulator install passed the short English clip (0% WER, 1 speaker, 11 timed words), Adaptive language ID (`en`), two-speaker meeting (24% WER, 2 speakers, 130 timed words), encrypted audio integrity, interrupted partial recovery, and deletion/cache cleanup.
- iPhone 18 Pro Simulator / iOS 27.2 Release build succeeded, installed fresh, and unpacked the newly generated model pack. Smoke passed: short English (0% WER, 1 speaker, 11 timed words), Adaptive language ID (`en`), two-speaker meeting (15% WER, 2 speakers, 128 timed words), encrypted audio integrity, interrupted partial recovery, and deletion/cache cleanup. The bundled `MODEL-LICENSES.txt` showed the new restriction notice. Simulator only; not a physical iPhone build.
- Local install artifacts, symbol/map files, and SHA-256 manifest are in the ignored workspace directory `work/v1.2.10/artifacts/`; the Android APK SHA-256 is `ba65fe7b6b95e305b6413bb492acbac92983278502382d81741de0c1df9ff694`, and the iOS Simulator ZIP SHA-256 is `ee31fe055f70d92825ab60f1eb25edfe8811d27d84268abe2aca76af9b5fecab`.
- `git diff --check` and Python compile check passed. Expo prebuild was clean before the native builds.
- GitHub Actions remains blocked before job steps by the account billing/spending-limit restriction; no hosted build ran. No GitHub release or tag has been created for 1.2.10.

## Use boundary

Do not use for real institute meetings until the institute approves the workflow, rights holders/institute review the model terms, and device and representative-accuracy gates pass. The iOS Simulator build is not installable on a physical iPhone.

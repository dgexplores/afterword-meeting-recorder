# Pilot release notes — 1.2.17 engineering candidate

- Added a device-local one-minute closeout to the meeting brief: review its source-linked summary, confirm follow-up owners, and revisit open actions linked from earlier meetings.
- Reset or invalidate closeout confirmations when transcript, speaker, owner, or referenced action details change.
- Updated the Android Release candidate to versionCode 30 and iOS to build 30.
- Android API 28 smoke passed for offline English/Hindi recognition, two-speaker diarization, timed words, encryption, interrupted-work recovery, deletion, and cache cleanup.
- iOS Simulator Release built and launched to first-run profile setup. Full iOS speech/storage smoke is not yet complete.
- Expo package patch versions were aligned with the Expo SDK. Expo Doctor passed all 20 checks; production dependency audit found zero vulnerabilities.
- TypeScript and all seven automated tests passed.

This is an engineering candidate for synthetic-data demos. It has not passed current-source Android API 36 checks, current-source iOS offline speech smoke, physical-device validation, hosted CI, or institute governance approval. Do not use real institute meetings or describe it as production-ready.

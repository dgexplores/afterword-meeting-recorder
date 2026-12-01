# Institute pilot handoff status

This is a **private engineering handoff**, not a published release. No App Store, Play Store or GitHub binary release has been created from the current source. The app is local-first and uses bundled speech and speaker models, but this build has not passed real-meeting accuracy or physical-device validation.

## Local artifacts

- **Android:** the latest SDK 58 Release APK was built from a fresh CNG project. It uses the local build signing key. An equivalent current-source APK reached the offline smoke test on an API 36 emulator, but that emulator exited before saving a final result; the fresh CNG APK has not yet been installed. This key differs from the older stable pilot key, so the APK will not update an install signed with that older key.
- **Older signed Android APK:** `Afterword-Android-universal.apk` is from the earlier GitHub Actions build `03755e8`. Its signing certificate SHA-256 is `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`. Keep that key in approved custody; never distribute the keystore.
- **iOS:** a fresh SDK 58 CNG Simulator app built, installed and launched on the iOS 27.2 iPhone 18 Pro simulator. It is a Mac Simulator artifact, not an iPhone install. A physical iPhone needs an Apple signing team and an approved distribution route.
- **Source:** private GitHub source is ready for versioned work; see the repository README and verification notes. No app binary is published.

## Pilot boundaries

Profiles, contacts, recordings, transcripts and follow-ups stay on the device. The optional profile is a local label, not sign-in; there is no shared meeting library, account sync or organization permission service. Sharing uses the phone's share sheet and is an explicit user choice. The speech model runs locally, but transcript quality needs human review. Use synthetic examples until the institute approves participant consent, retention, deletion, backup, device custody and sharing rules.

## Before distributing an institute APK

1. Re-run the current Android offline smoke on a running API 36 emulator and the institute's lowest-supported physical phone, including Android 9/API 28.
2. Review consented English, Hindi and Hinglish samples with an agreed accuracy bar.
3. Exercise background capture, lock-screen controls, interruptions, Reduce Motion, storage, heat and battery on the actual target devices.
4. Decide whether institute IT or the private pilot signing key owns Android update signing. All update APKs must retain the same package ID and signing key.
5. Complete physical iPhone signing/distribution and institute data-policy setup before inviting iOS testers.

Latest local checks and their limits are in `Afterword-Verification.md`. GitHub Actions run [`46690033833`](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/46690033833) for commit `b094a06` was rejected before runner startup because GitHub reports recent account payment failure or a spending limit that needs to be increased. It did not produce current-source artifacts.

# Android install and update path

## Current candidate

The current v1.2.16 engineering APK is a local artifact at:

`dist/afterword-v1.2.16-engineering-candidate/Afterword-Android-1.2.16.apk`

Its SHA-256 is recorded in the adjacent `SHA256SUMS.txt`. This React Native 0.88.2 APK is signed with the established pilot key and passed package, signature, alignment, and permission checks. Android API 28 and API 36 emulator smoke passed for offline speech, encrypted audio, recovery, and deletion/cache cleanup; accessibility build evidence is in `android-accessibility-api28-v1.2.16/` and `android-accessibility-api36-v1.2.16/` under `dist/afterword-v1.2.16-engineering-candidate/evidence/`. Both emulators are shut down. A physical Android phone is not currently visible to ADB, so microphone capture, playback, background behavior, and performance on phone hardware remain unverified. The candidate is not uploaded to GitHub; the latest GitHub prerelease is v1.2.11.

For the direct USB route, connect the phone with a data-capable cable, enable **Developer options → USB debugging**, and approve this computer on the phone. With the repository and candidate artifacts on the Mac, run `tools/install-android-candidate.sh`. It verifies the APK SHA-256 and requires exactly one authorized USB device. It rejects Wi-Fi paired targets and emulators, then runs `adb install -r`; Android will keep existing app data when the package and signing key match. The helper never uninstalls the app.

Alternatively, copy the APK to the phone over USB or another institute-approved file transfer method, verify its SHA-256 against `SHA256SUMS.txt`, open it from **Files/Downloads**, and approve the install prompt. Open Afterword, create a local device profile, and try the synthetic sample meetings.

Do not install the candidate over an existing Afterword installation unless its signing certificate matches the installed app. Do not uninstall an older-key build if it contains meeting data: uninstalling deletes its device-only library and encryption keys.

There is no Play Store listing, automatic updater, or public download page. Real-meeting use remains gated on physical-device checks and institute approval for recording consent, retention, deletion, sharing, and device access.

## Updates and signing

Future APKs must use the same application ID and signing key with a higher `versionCode`. Android can then install the update without removing local data. The v1.2.16 candidate has `versionCode` 29. Do not uninstall an older-key build until its meeting data has been handled under institute policy.

The pilot signing key is backed up outside the repository at `~/Library/Application Support/Afterword/Signing/afterword-pilot-upload.p12`; its password is stored in macOS Keychain. Approve key ownership and custody and arrange a second encrypted escrow copy before broader institute deployment.

## Hosted release workflow

GitHub Actions is the intended check and release path, but the latest v1.2.16 PR run [48864335107](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/48864335107) failed before any runner started because GitHub reports failed account payments or an Actions spending-limit restriction. No hosted checks or builds ran. The v1.2.16 source branch and local artifact have not been released on GitHub.

The v1.2.16 Simulator app launched successfully, but it is only for Mac testing. The v1.2.16 unsigned arm64 iPhoneOS app targets iOS 16.4 and is not installable until signed; physical installation and runtime behavior remain unverified. iPhone distribution requires Apple team signing and an approved route such as TestFlight or institute device distribution. Physical-device recording, playback, battery, and thermal checks remain outstanding.

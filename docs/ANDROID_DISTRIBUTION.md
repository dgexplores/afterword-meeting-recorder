# Android install and update path

## Current candidate

The v1.2.20 engineering APK is at `dist/afterword-v1.2.20-engineering-candidate/Afterword-Android-1.2.20.apk`. SHA-256: `76d135bfe1b2ab61766909f9703170bfe304435ea1baa4b619df3f54745998d3`. It uses package ID `com.afterword.meetings`, versionCode 33, and the established pilot signing certificate. `apksigner` and `zipalign` passed. Release permissions include microphone and notifications; they omit Internet, external-storage, and overlay access.

The APK has not been installed on an emulator or physical device in this update. Per the project owner's instruction, do not launch an emulator for this candidate. ADB currently lists no connected physical phone. Prior v1.2.18 emulator results do not verify this source revision.

On the build Mac, run `tools/verify-v1.2.20-artifacts.sh` to verify both local platform artifacts before sharing them. It checks signatures, versions, checksums, Android release permissions, and bundled capture disclosure without launching a simulator or emulator.

For an institute Android phone, connect a data-capable USB cable, enable **Developer options → USB debugging**, and approve this Mac. Run `tools/install-android-candidate.sh`. It verifies the pinned checksum and requires exactly one authorized physical USB phone. It rejects Wi-Fi-paired devices and emulators, and uses `adb install -r`; it never uninstalls the app. Alternatively, transfer the APK with an institute-approved method, verify its SHA-256, and open it from Files/Downloads.

Use synthetic sample meetings for the first walkthrough. Real recordings require institute approval for participant consent, retention/deletion, model/source rights, and device access, plus physical-device checks.

## Updates and signing

Future APKs must use the same application ID and signing key with a higher `versionCode`. v1.2.20 uses versionCode 33. Do not uninstall an older-key build until its meeting data is handled under institute policy. The key backup is outside the repository at `~/Library/Application Support/Afterword/Signing/afterword-pilot-upload.p12`; its password is in macOS Keychain. Confirm institute key ownership and create an approved second encrypted escrow before broader use.

## Hosted release workflow

GitHub Actions is the planned release path. The live [PR checks](https://github.com/dgexplores/afterword-meeting-recorder/pull/1) currently fail before job steps run; no hosted checks or builds ran. This APK is local and not uploaded to GitHub; v1.2.20 is not merged, tagged, or released.

An ad hoc signed v1.2.20 iOS Simulator archive is at `dist/afterword-v1.2.20-engineering-candidate/Afterword-iOS-Simulator-1.2.20.zip`; it was code-signature verified but not launched. The iPhoneOS arm64 target also compiles unsigned. Neither is an installable physical iPhone build. iPhone distribution needs an Apple team identity and an approved route such as TestFlight or institute device distribution. Physical Android/iPhone recording, playback, battery, and thermal checks remain outstanding.

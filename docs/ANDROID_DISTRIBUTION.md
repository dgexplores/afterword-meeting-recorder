# Android install and update path

## Current candidate

The v1.2.21 engineering APK is at `~/Downloads/Afterword-Android-1.2.21.apk` and `dist/afterword-v1.2.21-engineering-candidate/Afterword-Android-1.2.21.apk`. SHA-256: `8800230c6a166065861ee64ded72f0eb4fdf07c338cd3dc22c2069d06771746f`. It uses package ID `com.afterword.meetings`, versionCode 34, and the established pilot signing certificate. `apksigner`, `zipalign`, and the pinned artifact verifier passed. Release permissions include microphone and notifications; they omit Internet, external-storage, and overlay access.

The APK has not been installed on an emulator or physical device in this update. Per the project owner's instruction, do not launch an emulator for this candidate. ADB currently lists no connected physical phone. Prior v1.2.18 emulator results do not verify this source revision.

On the build Mac, run `tools/verify-v1.2.21-artifacts.sh` to verify both local platform artifacts before sharing them. It checks signatures, versions, checksums, Android release permissions, and current permission/readiness copy without launching a simulator or emulator.

For an institute Android phone, connect a data-capable USB cable, enable **Developer options → USB debugging**, and approve this Mac. Run `tools/install-android-candidate.sh`. It verifies the pinned checksum and requires exactly one authorized physical USB phone. It rejects Wi-Fi-paired devices and emulators, and uses `adb install -r`; it never uninstalls the app. Alternatively, transfer the APK with an institute-approved method, verify its SHA-256, and open it from Files/Downloads.

Use synthetic sample meetings for the first walkthrough. Real recordings require institute approval for participant consent, retention/deletion, model/source rights, and device access, plus physical-device checks.

## Updates and signing

Future APKs must use the same application ID and signing key with a higher `versionCode`. v1.2.21 uses versionCode 34. Do not uninstall an older-key build until its meeting data is handled under institute policy. The key backup is outside the repository at `~/Library/Application Support/Afterword/Signing/afterword-pilot-upload.p12`; its password is in macOS Keychain. Confirm institute key ownership and create an approved second encrypted escrow before broader use.

## Hosted release workflow

GitHub Actions is the planned release path. The live [PR checks](https://github.com/dgexplores/afterword-meeting-recorder/pull/1) currently fail before job steps run; no hosted checks or builds ran. This APK is local and not uploaded to GitHub; v1.2.21 is not merged, tagged, or released.

An ad hoc signed v1.2.21 iOS Simulator archive is at `~/Downloads/Afterword-iOS-Simulator-1.2.21.zip`; it was code-signature verified but not launched. The iPhoneOS arm64 target also compiles unsigned. Neither is an installable physical iPhone build. iPhone distribution needs an Apple team identity and an approved route such as TestFlight or institute device distribution. Physical Android/iPhone recording, playback, battery, and thermal checks remain outstanding.

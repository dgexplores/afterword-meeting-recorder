# Android install and update path

## Current candidate

The v1.2.24 engineering APK is at `~/Downloads/Afterword-Android-1.2.24.apk` and `dist/afterword-v1.2.24-engineering-candidate/Afterword-Android-1.2.24.apk`. SHA-256: `5d1aa80b93069928e0ebc96588a508e80fc14f1d5816dc145118f0d11c9c2540`. It uses package ID `com.afterword.meetings`, versionCode 37, and the established pilot signing certificate (SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`). The manifest requests microphone and notification permissions and omits Internet, external-storage, and overlay access.

The APK has not been installed on an emulator or physical device. Per the project owner's instruction, do not launch an emulator. No physical Android phone is currently connected. Prior revisions do not verify this source revision's runtime behavior.

On the build Mac, run `tools/verify-v1.2.24-artifacts.sh` before sharing either platform artifact. It checks checksums, signatures, versions, Android permissions, and current UI copy without launching a simulator or emulator.

For an institute Android phone, connect a data-capable USB cable, enable **Developer options → USB debugging**, and approve this Mac. Run `tools/install-android-candidate.sh`; it verifies the pinned checksum and requires exactly one authorized physical USB phone. It rejects Wi-Fi-paired devices and emulators, and uses `adb install -r`; it never uninstalls the app. Alternatively, transfer the APK with an institute-approved method, verify its SHA-256, and open it from Files/Downloads.

Use synthetic sample meetings for an initial walkthrough. Real recordings require written institute approval, approved participant consent and retention/deletion procedures, model/source rights review, and physical-device validation.

## Updates and signing

Future APKs must retain the application ID and signing key and increase `versionCode`. v1.2.24 uses versionCode 37. Do not uninstall an older-key build until local meeting data is handled under institute policy. The key backup is outside the repository at `~/Library/Application Support/Afterword/Signing/afterword-pilot-upload.p12`; its password is in macOS Keychain. Confirm institute key ownership and create approved encrypted escrow before broader distribution.

## Hosted release workflow

GitHub Actions is the planned release path. The latest observed PR checks were blocked before job steps by account payment/spending-limit status; no hosted checks or builds ran. This APK is local and not uploaded to GitHub; v1.2.24 is not merged, tagged, or released.

The v1.2.24 iOS archive is a signed Mac Simulator build only; it was not launched and cannot be installed on an iPhone. The iPhoneOS arm64 target compiles unsigned. iPhone distribution needs an Apple team identity and an approved route such as TestFlight or institute device distribution. Physical Android/iPhone recording, playback, battery, and thermal checks remain outstanding.

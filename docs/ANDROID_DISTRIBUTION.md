# Android install and update path

## Current candidate

The v1.2.33 source is configured for package ID `com.afterword.meetings`, versionCode 46, and the established pilot signing certificate (SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`). Its universal APK is in `~/Downloads/Afterword-Android-1.2.33.apk` (SHA-256 `15e9abbe4a83cea63d966eb41381ecd61c4a33fa37042cbd96ff7f7fdcb79ff5`). Static checks passed; physical-device runtime validation remains outstanding.

The APK has not been installed on a physical device. Per the project owner's instruction, do not launch an emulator. No physical Android phone is currently connected, and the USB installer refuses to use an emulator. Prior revisions do not verify this source revision's runtime behavior.

After building on the build Mac, run `tools/verify-v1.2.33-artifacts.sh` before sharing either platform artifact. It checks checksums, signatures, versions, Android permissions, ABI contents, and current UI copy without launching an emulator or simulator.

For an institute Android phone, connect a data-capable USB cable, enable **Developer options → USB debugging**, and approve this Mac. After the v1.2.33 APK has been built and verified, run `tools/install-android-candidate-v1.2.33.sh`; it verifies the pinned checksum and requires exactly one authorized physical USB phone. It rejects Wi-Fi-paired devices and emulators, and uses `adb install -r`; it never uninstalls the app. Alternatively, transfer the APK with an institute-approved method, verify its SHA-256, and open it from Files/Downloads.

Use synthetic sample meetings for an initial walkthrough. Real recordings require written institute approval, approved participant consent and retention/deletion procedures, model/source rights review, and physical-device validation.

## Updates and signing

Future APKs must retain the application ID and signing key and increase `versionCode`. v1.2.33 uses versionCode 46. Do not uninstall an older-key build until local meeting data is handled under institute policy. The key backup is outside the repository at `~/Library/Application Support/Afterword/Signing/afterword-pilot-upload.p12`; its password is in macOS Keychain. Confirm institute key ownership and create approved encrypted escrow before broader distribution.

## Hosted release workflow

GitHub Actions is the planned release path. The latest observed PR checks were blocked before job steps by account payment/spending-limit status; no hosted checks or builds ran. This APK is local and not uploaded to GitHub; v1.2.33 is not merged, tagged, or released.

The v1.2.33 Simulator archive is in `~/Downloads/Afterword-iOS-Simulator-1.2.33.zip` (SHA-256 `a45b3337d7071943d76924ac101fdd031bf5c5ccc6e219363f4f4fed824984fb`); the unsigned iPhoneOS arm64 target compiled. The archive has not been launched. A Simulator archive cannot be installed on an iPhone. iPhone distribution needs an Apple team identity and an approved route such as TestFlight or institute device distribution. Physical Android/iPhone recording, playback, battery, and thermal checks remain outstanding.

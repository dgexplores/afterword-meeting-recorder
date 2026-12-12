# Android install and update path

## Current candidate

The v1.2.27 engineering APK is at `~/Downloads/Afterword-Android-1.2.27.apk` and `dist/afterword-v1.2.27-engineering-candidate/Afterword-Android-1.2.27.apk`. SHA-256: `6fc10f9f5c08c55fe42b9f57580932cc81d6e379e595721325c70ecc62815b89`. It uses package ID `com.afterword.meetings`, versionCode 40, and the established pilot signing certificate (SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`). The manifest requests microphone and notification permissions and omits Internet, external-storage, and overlay access.

The APK has not been installed on a physical device. Per the project owner's instruction, do not launch an emulator. No physical Android phone is currently connected, and the USB installer refuses to use an emulator. Prior revisions do not verify this source revision's runtime behavior.

On the build Mac, run `tools/verify-v1.2.27-artifacts.sh` before sharing either platform artifact. It checks checksums, signatures, versions, Android permissions, and current UI copy without launching an emulator or simulator.

For an institute Android phone, connect a data-capable USB cable, enable **Developer options → USB debugging**, and approve this Mac. Run `tools/install-android-candidate.sh`; it verifies the pinned checksum and requires exactly one authorized physical USB phone. It rejects Wi-Fi-paired devices and emulators, and uses `adb install -r`; it never uninstalls the app. Alternatively, transfer the APK with an institute-approved method, verify its SHA-256, and open it from Files/Downloads.

Use synthetic sample meetings for an initial walkthrough. Real recordings require written institute approval, approved participant consent and retention/deletion procedures, model/source rights review, and physical-device validation.

## Updates and signing

Future APKs must retain the application ID and signing key and increase `versionCode`. v1.2.27 uses versionCode 40. Do not uninstall an older-key build until local meeting data is handled under institute policy. The key backup is outside the repository at `~/Library/Application Support/Afterword/Signing/afterword-pilot-upload.p12`; its password is in macOS Keychain. Confirm institute key ownership and create approved encrypted escrow before broader distribution.

## Hosted release workflow

GitHub Actions is the planned release path. The latest observed PR checks were blocked before job steps by account payment/spending-limit status; no hosted checks or builds ran. This APK is local and not uploaded to GitHub; v1.2.27 is not merged, tagged, or released.

The v1.2.27 iOS archive is a signed Mac Simulator build only; it was not launched and cannot be installed on an iPhone. The iPhoneOS arm64 target compiles unsigned. iPhone distribution needs an Apple team identity and an approved route such as TestFlight or institute device distribution. Physical Android/iPhone recording, playback, battery, and thermal checks remain outstanding.

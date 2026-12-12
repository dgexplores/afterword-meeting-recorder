# Android install and update path

## Current candidate

The v1.2.18 engineering APK is at `dist/afterword-v1.2.18-engineering-candidate/Afterword-Android-1.2.18.apk`. SHA-256: `6c2dc93e45664c9cce3e001bbfdd88f281435aeb7755feb95e71e940fb36b958`. It uses package ID `com.afterword.meetings`, versionCode 31, and the established pilot signing certificate. `apksigner` and `zipalign` passed. Release permissions include microphone and notifications; they omit Internet, external-storage, and overlay access.

It updated v1.2.17 in place on the API 28 emulator, preserving the original install timestamp. The bundled synthetic English/Hindi speech workflow, two-speaker diarization, timed words, encrypted audio round-trip, interrupted-work recovery, and deletion/cache cleanup passed. See [verification](VERIFICATION.md) for scores and limits.

For an institute Android phone, connect a data-capable USB cable, enable **Developer options → USB debugging**, and approve this Mac. Run `tools/install-android-candidate.sh`. It verifies the pinned checksum and requires exactly one authorized physical USB phone. It rejects Wi-Fi-paired devices and emulators, and uses `adb install -r`; it never uninstalls the app. Alternatively, transfer the APK with an institute-approved method, verify its SHA-256, and open it from Files/Downloads.

Use synthetic sample meetings for the first walkthrough. Real recordings require institute approval for participant consent, retention/deletion, model/source rights, and device access, plus physical-device checks.

## Updates and signing

Future APKs must use the same application ID and signing key with a higher `versionCode`. v1.2.18 uses versionCode 31. Do not uninstall an older-key build until its meeting data is handled under institute policy. The key backup is outside the repository at `~/Library/Application Support/Afterword/Signing/afterword-pilot-upload.p12`; its password is in macOS Keychain. Confirm institute key ownership and create an approved second encrypted escrow before broader use.

## Hosted release workflow

GitHub Actions is the planned release path. PR run [48977342927](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/48977342927) failed before a runner started because GitHub reported account payment/spending-limit restrictions. No hosted checks or builds ran for that attempt. The current APK is local and not uploaded to GitHub; v1.2.18 is not merged, tagged, or released.

The iOS Simulator app was built from the same lockfile and launches on iPhone 17 Simulator. It is for Mac demonstrations. iPhone distribution needs an Apple team identity and an approved route such as TestFlight or institute device distribution. Physical Android/iPhone recording, playback, battery, and thermal checks remain outstanding.

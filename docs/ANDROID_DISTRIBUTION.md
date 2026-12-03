# Android install and update path

## Current private pilot APK

The signed v1.0.7 APK is available in the private [GitHub prerelease](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.0.7) and in the local handoff at `outputs/v1.0.7/Afterword-Android-v1.0.7.apk`. It uses package `com.afterword.meetings`, versionCode 9, and the established pilot signing key. SHA-256: `e53ff2d3377295312fac1116d7983d831bbb9c74c233d4bbf5a4eedfc8943d18`.

This is a local engineering evaluation build. Use synthetic samples until the institute approves real-meeting recording and physical-device checks are complete. There is no Play Store listing, automatic updater, or public download page.

1. A repository collaborator downloads the APK from the private GitHub release.
2. On Android, open the downloaded APK from **Files/Downloads**.
3. If Android asks, allow the Files app or browser to install unknown apps, return to the installer, and tap **Install**.
4. Open Afterword, create a local device profile, and try the synthetic samples.

## Updates and signing

Future APKs must use the same application ID and signing key with a higher `versionCode`. Android can then install the update without removing local data. Do not uninstall an older-key build until its meeting data has been exported under institute policy.

The signing key is backed up outside the repository at `~/Library/Application Support/Afterword/Signing/afterword-pilot-upload.p12`; its password is stored in macOS Keychain. Approve key ownership and custody and arrange a second encrypted escrow copy before broader institute deployment.

## Hosted release workflow

GitHub Actions builds and tests release assets before publishing `pilot-*` tags. Runs currently fail before the jobs start because of the account billing/spending-limit restriction. The v1.0.7 release is the no-cost local-build fallback: clean Android/iOS Release builds, matching signing identity, bundled model smoke checks, emulator recording checks, checksums, and a source snapshot were verified locally before uploading the private prerelease. Hosted CI must be restored before future automated releases.

The iOS asset in the release is a Simulator build, not installable on a physical iPhone. iPhone distribution requires Apple device signing and an approved route such as TestFlight or institute device distribution. Physical-device recording, playback, battery, and thermal checks remain outstanding.

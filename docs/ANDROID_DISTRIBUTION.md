# Android install and update path

## Installing this pilot APK

1. The current artifact `outputs/Afterword-Android-pilot-v1.0.1-privacy-update.apk` is a local 382 MB pilot-key signed build (version 1.0.1, versionCode 3). Its SHA-256 is recorded in the adjacent `.sha256` file. It passed the API 28 bundled synthetic speech smoke and installed over the previous version signed by the same key. It has not been published to GitHub. Use synthetic samples until physical-device capture and institute approval are complete.
2. On the Android phone, download the APK and open it from **Files/Downloads**.
3. If Android asks, allow the Files app or browser to install unknown apps, then return to the installer and tap **Install**.
4. Open Afterword, create a local device profile, and use the synthetic sample before recording a real meeting.

This would be a manual sideload after a stable release exists. There is no Play Store listing, automatic updater or account-based download page. The current APK is not in a GitHub Release.

## How updates will work

For an update, build a new APK with the same application ID (`com.afterword.meetings`) and the same signing key. Increase `versionCode` and `versionName`, share the new APK through the same approved private channel, then each tester opens it and taps **Install**. Android installs it over the prior version and keeps local data when package and key match.

The current APK uses the established pilot key and its update over the prior same-key pilot build succeeded. Before institute distribution, approve key ownership and custody, place a protected escrow copy under institute policy, and test the complete install/record/recover workflow on physical devices. Do not uninstall an older-key installation just to switch APKs unless its local meeting data has been exported or institute-approved backup is in place.

## Private GitHub path

The private repository workflow is configured to build Android and attach an APK to a private `pilot-*` prerelease after CI passes. That is not active: run [47060573692](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47060573692) failed before runner startup: both required jobs have no runner or steps, so build/smoke/release jobs were skipped. The current privacy update is pushed in commit `5f5fb3e`; hosted verification is still unavailable. These no-runner failures are consistent with an account billing/spending-limit restriction. GitHub Release downloads would be available only to repository collaborators.

No app binaries are published to the Play Store or a public GitHub Release.

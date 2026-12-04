# Private pilot releases

The repository is private. Source changes go to `main`; downloadable pilot builds are created only from an explicit `pilot-*` tag.

## Publish a pilot update

1. Update the app and README. For every update, increase `expo.android.versionCode` and `expo.ios.buildNumber` in `app.json`. Keep `expo.version` as the user-visible version. Android refuses an APK update whose version code is not greater than the installed build.
2. Run `npm ci`, `npx expo-doctor`, `npm run typecheck`, `npm test`, and `npm audit --omit=dev`.
3. Push the reviewed commit to `main` and wait for clean Android and iOS Release builds and their available smoke checks. The publisher updates an existing prerelease's generated assets, which supports the local-build fallback followed by a hosted rebuild. If GitHub reports a billing/spending-limit block, hosted jobs did not run. For a time-limited no-cost pilot, a local fallback may be released only after the full local release gates in `VERIFICATION.md` pass, the Android APK is confirmed signed with the established key, all assets are checksummed, and the release is clearly marked prerelease with institute/device limits. Never describe that fallback as hosted-CI verified or institute-approved. Restore hosted CI before the next release.
4. Create and push the matching semantic version prerelease tag on that commit (for example, app version `1.2.8` uses `pilot-v1.2.8`):

   ```sh
   git tag -a pilot-vX.Y.Z -m "Afterword X.Y.Z private pilot preview"
   git push origin pilot-vX.Y.Z
   ```

5. GitHub Actions rebuilds both native apps from the tag when hosted billing is available. The workflow defaults to read-only repository permissions; the publish job alone receives `contents: write`. The Android job requires the four `ANDROID_KEYSTORE_*` / `ANDROID_KEY_*` Actions Secrets, signs with the stable pilot key, and packages the APK together with its R8 mapping file. The iOS job builds and packages an ad hoc signed Simulator app and its dSYM, then runs the local speech smoke check. The publish job creates a private GitHub prerelease with both apps, both symbol archives, the source snapshot, narrated workflow pitch and poster, silent screen preview, pitch brief, README, release notes, verification and privacy/accessibility reviews, and a SHA-256 manifest. Keep symbol archives private with the binaries. If hosted CI is blocked, follow the explicit local fallback in step 3 and preserve its evidence.
6. Open **Releases** in the private repository and download the assets. Give download access by granting repository collaborator access under **Settings → Collaborators**; do not make this repository public to distribute a pilot build.

## Installation and updates

- Android users download and install the APK. A later APK from the tagged workflow can install over it while the package ID and pilot signing key remain unchanged and its `versionCode` is higher. Never rotate or delete the signing key casually. The release Mac backup is outside the repository at `~/Library/Application Support/Afterword/Signing/afterword-pilot-upload.p12`; the password is in macOS Keychain under account `afterword-pilot` and service `com.afterword.android.keystore-password`. Keep a second copy in institute-approved encrypted key escrow before wider distribution.
- The iOS zip is a Mac Simulator build only. Physical iPhone delivery requires an Apple Developer team, signing, and an approved route such as TestFlight or institute device distribution. The hosted workflow includes the same iOS smoke check, but it has not run on GitHub because billing prevents runner startup.
- Meeting data and device-local profile stay on each phone during app updates; uninstalling the app removes its private local data. There is no cross-device sync or account recovery.

The Android pilot signing key is not a Play Store upload key unless the institute explicitly adopts it through its signing policy. No App Store or Play Store upload is performed by this workflow.

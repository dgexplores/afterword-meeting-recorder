# Private pilot releases

The repository is private. The current engineering candidate is on `codex/candidate-v1.2.11`; source changes have not been merged to `main`. Downloadable pilot builds are created only from an explicit `pilot-*` tag.

## Publish a pilot update

1. Update the app and README. For every update, increase `expo.android.versionCode` and `expo.ios.buildNumber` in `app.json`. Keep `expo.version` as the user-visible version. Android refuses an APK update whose version code is not greater than the installed build.
2. Run `npm ci`, `npx expo-doctor`, `npm run typecheck`, `npm test`, and `npm audit` against all locked dependencies, including build tooling.
3. Merge the reviewed commit to `main` and wait for clean Android and iOS simulator-target Release builds and static artifact checks. The iPhoneOS build-compatibility job must also pass before a cross-platform pilot release can publish. It checks the unsigned iPhoneOS arm64 Release target at the declared deployment minimum without launching a simulator or phone. A successful compile is not physical-device or institute approval: Apple signing, iPhone installation and recording checks remain required. If GitHub reports a billing/spending-limit block, hosted jobs did not run. Never describe a local fallback as hosted-CI verified or institute-approved.
4. Create and push the matching semantic version prerelease tag on that commit (for example, app version `1.2.18` uses `pilot-v1.2.18`):

   ```sh
   git tag -a pilot-vX.Y.Z -m "Afterword X.Y.Z private pilot preview"
   git push origin pilot-vX.Y.Z
   ```

5. GitHub Actions rebuilds the Android APK and iOS Simulator app from the tag when hosted billing is available. The workflow defaults to read-only repository permissions; the publish job alone receives `contents: write`. Pull request verification always omits the long-lived Android signing secrets and uses a debug-signed Release APK; that build is only for CI and cannot update pilot installs. The stable key is available only to trusted non-PR pushes/tags. A `pilot-*` tag requires all four `ANDROID_KEYSTORE_*` / `ANDROID_KEY_*` Actions Secrets and signs with the stable pilot key. The Android job packages the APK together with its R8 mapping file. The iOS job packages an ad hoc signed simulator-target app and its dSYM without booting a simulator. A separate iPhoneOS compile-compatibility job checks the device slice; the publish job requires it to pass. The iOS jobs use GitHub's `xcode-27` ARM64 runner, which GitHub lists as generally available in its [Xcode 27 runner announcement](https://github.blog/changelog/2026-10-15-xcode-27-runner-image-generally-available/) and [hosted-runner labels](https://docs.github.com/en/actions/how-tos/write-workflows/choose-where-workflows-run/choose-the-runner-for-a-job). Runtime validation remains a physical-device gate. The publisher creates a private prerelease with both apps, symbol archives, source snapshot, walkthrough media, Android install guide, speech model evaluation and its pinned Hindi fallback results/reproduction files, README, release notes, verification and privacy/accessibility reviews, and a SHA-256 manifest. Keep symbol archives private with the binaries.

   Third-party Actions are pinned to full commit SHAs in `.github/workflows/ci.yml`; comments retain their release labels. When updating an Action, verify the SHA from its official repository, review its release notes and permissions, update the SHA and comment together, then run `actionlint` and the workflow on the candidate before release.
6. Open **Releases** in the private repository and download the assets. Give download access by granting repository collaborator access under **Settings → Collaborators**; do not make this repository public to distribute a pilot build.

## Installation and updates

- Android users download and install the APK. A later APK from the tagged workflow can install over it while the package ID and pilot signing key remain unchanged and its `versionCode` is higher. Never rotate or delete the signing key casually. The release Mac backup is outside the repository at `~/Library/Application Support/Afterword/Signing/afterword-pilot-upload.p12`; the password is in macOS Keychain under account `afterword-pilot` and service `com.afterword.android.keystore-password`. Keep a second copy in institute-approved encrypted key escrow before wider distribution.
- The current iOS zip is an ad hoc signed Mac Simulator build only. It passed signature verification but was not launched. It is not installable on a physical iPhone. Physical iPhone delivery requires an Apple Developer team, signing, an approved route such as TestFlight or institute device distribution, and hardware validation.
- Meeting data and device-local profile stay on each phone during app updates; uninstalling the app removes its private local data. There is no cross-device sync or account recovery.

## Current v1.2.33 engineering candidate

The v1.2.33 candidate is on `codex/candidate-v1.2.11` for draft review in [PR #1](https://github.com/dgexplores/afterword-meeting-recorder/pull/1). It has not been merged to `main` or tagged. Local artifacts are in the gitignored `dist/afterword-v1.2.33-engineering-candidate/`; see [candidate notes](CANDIDATE_1.2.33.md). The Android APK and signed iOS Simulator archive passed pinned static verification; the unsigned iPhoneOS arm64 target compiled. `npm ci`, `npm run typecheck`, all 9 automated tests, Expo Doctor (20/20), full `npm audit` (0 vulnerabilities), and static artifact verification passed locally. Neither app was launched; no emulator or simulator was launched. Physical-device runtime checks are still needed; no physical iPhone or Apple signing team is available. GitHub account billing/spending-limit status blocked hosted steps before any step ran. No GitHub release was created. See [verification evidence](VERIFICATION.md) and [build provenance](BUILD_PROVENANCE_1.2.33.md).

The Android pilot signing key is not a Play Store upload key unless the institute explicitly adopts it through its signing policy. No App Store or Play Store upload is performed by this workflow.

The v1.2.33 candidate source is on `codex/candidate-v1.2.11`; its local artifacts and SHA-256 manifest are under `dist/afterword-v1.2.33-engineering-candidate/`. Run `tools/verify-v1.2.33-artifacts.sh` before sharing these local files. Build products are intentionally gitignored and were not uploaded. Do not tag or publish until hosted CI, platform runtime checks, and institute gates pass.

## Source governance limitation

The repository is private, and the current `main` branch has no enforced branch protection. The GitHub API rejected ruleset access with a plan restriction; GitHub documents protection rules and rulesets for private repositories as paid-plan features ([branch protections](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches), [rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets)). PR #1 provides a review surface, but it is a draft and direct pushes to `main` are not technically blocked. Keep source review as a release gate. Do not make the repository public just to obtain free branch protection.

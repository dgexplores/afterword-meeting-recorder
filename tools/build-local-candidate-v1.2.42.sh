#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"
version='1.2.42'
build_number='55'
audience="${AFTERWORD_BUILD_AUDIENCE:-demo}"
case "$audience" in
  demo)
    export EXPO_PUBLIC_ACCESS_MODE=demo
    unset EXPO_PUBLIC_ORG_ID EXPO_PUBLIC_ORG_PUBLIC_KEY
    key_store="$HOME/Library/Application Support/Afterword/Signing/afterword-pilot-upload.p12"
    suffix=engineering-candidate ;;
  organization)
    : "${EXPO_PUBLIC_ORG_ID:?Set the institute ID}"
    : "${EXPO_PUBLIC_ORG_PUBLIC_KEY:?Set the institute Ed25519 public key}"
    : "${AFTERWORD_ORG_KEYSTORE_PATH:?Set the institute Android signing store path}"
    : "${AFTERWORD_ORG_KEYSTORE_PASSWORD:?Set the signing store password securely}"
    : "${AFTERWORD_ORG_KEY_ALIAS:?Set the signing key alias}"
    : "${AFTERWORD_ORG_KEY_PASSWORD:?Set the signing key password securely}"
    : "${AFTERWORD_ORG_CERT_SHA256:?Set the approved Android certificate SHA-256}"
    [[ "$AFTERWORD_ORG_CERT_SHA256" =~ ^[0-9a-f]{64}$ ]] || { echo 'Invalid certificate digest.' >&2; exit 1; }
    [[ "$AFTERWORD_ORG_CERT_SHA256" != 'abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411' ]] || {
      echo 'Organization builds require a distinct institute signing certificate.' >&2; exit 1;
    }
    export EXPO_PUBLIC_ACCESS_MODE=organization
    key_store="$AFTERWORD_ORG_KEYSTORE_PATH"
    # Keep signing passwords out of npm and Expo child-process environments.
    org_store_password="$AFTERWORD_ORG_KEYSTORE_PASSWORD"
    org_key_password="$AFTERWORD_ORG_KEY_PASSWORD"
    unset AFTERWORD_ORG_KEYSTORE_PASSWORD AFTERWORD_ORG_KEY_PASSWORD
    suffix=organization-candidate ;;
  *) echo 'Unknown build audience.' >&2; exit 2 ;;
esac
candidate_dir="$repo_root/dist/afterword-v${version}-${suffix}"
log_dir="${TMPDIR:-/tmp}/afterword-v${version}-${audience}-local-build"

for tool in node npm python3 xcodebuild codesign ditto security; do
  command -v "$tool" >/dev/null 2>&1 || { echo "Required tool not found: $tool" >&2; exit 1; }
done
[[ -d "${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Library/Android/sdk}}" ]] || {
  echo 'Android SDK not found. Set ANDROID_HOME or ANDROID_SDK_ROOT.' >&2; exit 1;
}
[[ -s "$key_store" ]] || { echo 'The configured Android signing store is unavailable.' >&2; exit 1; }
node - "$version" "$build_number" <<'NODE'
const fs = require('node:fs');
const config = JSON.parse(fs.readFileSync('app.json', 'utf8')).expo;
const [version, build] = process.argv.slice(2);
if (config.version !== version || String(config.android.versionCode) !== build || config.ios.buildNumber !== build) {
  throw new Error(`Expected app.json version ${version}, Android versionCode ${build}, and iOS buildNumber ${build}.`);
}
NODE

mkdir -p "$log_dir" "$candidate_dir"
npm ci
if [[ "$audience" == organization ]]; then
  node --input-type=module <<'NODE'
import { validOrganizationConfig } from './src/enrollment.mjs';
if (!validOrganizationConfig(process.env.EXPO_PUBLIC_ORG_ID, process.env.EXPO_PUBLIC_ORG_PUBLIC_KEY)) {
  throw new Error('Invalid institute ID or Ed25519 public key.');
}
NODE
fi
if [[ ! -s assets/generated/AfterwordOfflineModelPack.tar.bz2 || ! -s assets/generated/AfterwordOfflineModelPack.tar.ios.bz2 ]]; then
  python3 -m venv .venv
  .venv/bin/python -m pip install --requirement tools/whisper/requirements.txt
  .venv/bin/python tools/prepare_offline_models.py
fi
npx expo-doctor
npm run typecheck
npm test
npm audit

npx expo prebuild --clean --platform android
export AFTERWORD_KEYSTORE_PATH="$key_store"
if [[ "$audience" == organization ]]; then
  export AFTERWORD_KEYSTORE_PASSWORD="$org_store_password"
  export AFTERWORD_KEY_ALIAS="$AFTERWORD_ORG_KEY_ALIAS"
  export AFTERWORD_KEY_PASSWORD="$org_key_password"
  unset org_store_password org_key_password
else
  key_password="$(security find-generic-password -a afterword-pilot -s com.afterword.android.keystore-password -w)"
  export AFTERWORD_KEYSTORE_PASSWORD="$key_password"
  export AFTERWORD_KEY_ALIAS=afterword-pilot
  export AFTERWORD_KEY_PASSWORD="$key_password"
  unset key_password
fi
if ! (cd android && ./gradlew assembleRelease) > "$log_dir/android.log" 2>&1; then
  tail -n 80 "$log_dir/android.log" >&2
  exit 1
fi
cp android/app/build/outputs/apk/release/app-release.apk "$candidate_dir/Afterword-Android-${version}.apk"
unset AFTERWORD_KEYSTORE_PATH AFTERWORD_KEYSTORE_PASSWORD AFTERWORD_KEY_ALIAS AFTERWORD_KEY_PASSWORD

rn_core_cache="$HOME/Library/Caches/ReactNative/reactnative-core-0.88.2-debug.tar.gz"
rn_deps_cache="$HOME/Library/Caches/ReactNative/reactnative-dependencies-0.88.2-debug.tar.gz"
hermes_cache="$HOME/Library/Caches/ReactNative/hermes-ios-260318099.0.5-debug.tar.gz"
[[ -s "$rn_core_cache" ]] && export RCT_TESTONLY_RNCORE_TARBALL_PATH="$rn_core_cache"
[[ -s "$rn_deps_cache" ]] && export RCT_USE_LOCAL_RN_DEP="$rn_deps_cache"
[[ -s "$hermes_cache" ]] && export HERMES_ENGINE_TARBALL_PATH="$hermes_cache"
npx expo prebuild --clean --platform ios

simulator_derived="$log_dir/ios-simulator-derived"
if ! xcodebuild -workspace ios/Afterword.xcworkspace -scheme Afterword \
  -configuration Release -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath "$simulator_derived" CODE_SIGNING_ALLOWED=YES CODE_SIGN_IDENTITY=- build \
  > "$log_dir/ios-simulator.log" 2>&1; then
  tail -n 100 "$log_dir/ios-simulator.log" >&2
  exit 1
fi
simulator_app="$simulator_derived/Build/Products/Release-iphonesimulator/Afterword.app"
ditto -c -k --sequesterRsrc --keepParent "$simulator_app" \
  "$candidate_dir/Afterword-iOS-Simulator-${version}.zip"

device_derived="$log_dir/ios-device-derived"
if ! xcodebuild -workspace ios/Afterword.xcworkspace -scheme Afterword \
  -configuration Release -sdk iphoneos -destination 'generic/platform=iOS' \
  -derivedDataPath "$device_derived" CODE_SIGNING_ALLOWED=NO build \
  > "$log_dir/ios-device.log" 2>&1; then
  tail -n 100 "$log_dir/ios-device.log" >&2
  exit 1
fi

(
  cd "$candidate_dir"
  shasum -a 256 "Afterword-Android-${version}.apk" "Afterword-iOS-Simulator-${version}.zip" > SHA256SUMS.txt
)
tools/verify-v1.2.42-artifacts.sh --verify-rebuild
printf 'Candidate artifacts: %s\n' "$candidate_dir"
printf 'Build logs: %s\n' "$log_dir"
echo 'No emulator or simulator was launched.'

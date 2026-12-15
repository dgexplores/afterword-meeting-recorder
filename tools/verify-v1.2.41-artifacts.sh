#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
audience="${AFTERWORD_BUILD_AUDIENCE:-demo}"
case "$audience" in
  demo) suffix=engineering-candidate; package_id=com.afterword.meetings ;;
  organization)
    suffix=organization-candidate
    package_id=com.afterword.meetings.institute
    : "${AFTERWORD_ORG_CERT_SHA256:?Set the approved Android certificate SHA-256}"
    : "${EXPO_PUBLIC_ORG_ID:?Set the institute ID}"
    : "${EXPO_PUBLIC_ORG_PUBLIC_KEY:?Set the institute public key}" ;;
  *) echo 'Unknown build audience.' >&2; exit 2 ;;
esac
candidate_dir="$repo_root/dist/afterword-v1.2.41-${suffix}"
verification_mode="${1:-pinned}"
if [[ "$verification_mode" != 'pinned' && "$verification_mode" != '--verify-rebuild' ]]; then
  echo 'Usage: verify-v1.2.41-artifacts.sh [--verify-rebuild]' >&2
  exit 2
fi
universal_apk="$candidate_dir/Afterword-Android-1.2.41.apk"
simulator_zip="$candidate_dir/Afterword-iOS-Simulator-1.2.41.zip"
expected_universal_sha='e9fefd7836b38188ba4ad36c88452dfbb182be247897d9d5a038449c40cd0966'
expected_ios_sha='51aa3fc8e55eb8fd71f220679923cbd4ef3fde7a6935894694ebf12f22270318'
expected_cert_sha='abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411'
if [[ "$audience" == organization ]]; then
  [[ "$verification_mode" == '--verify-rebuild' ]] || { echo 'Organization builds require a separately recorded release hash and --verify-rebuild.' >&2; exit 2; }
  expected_cert_sha="$AFTERWORD_ORG_CERT_SHA256"
fi
sdk_root="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$HOME/Library/Android/sdk}}"
build_tools="$(find "$sdk_root/build-tools" -mindepth 1 -maxdepth 1 -type d -print 2>/dev/null | sort -V | tail -n 1)"

for tool in shasum ditto codesign xcrun unzip node; do
  command -v "$tool" >/dev/null 2>&1 || { echo "Required tool not found: $tool" >&2; exit 1; }
done
for tool in aapt apksigner zipalign; do
  test -x "$build_tools/$tool" || { echo "Android build tool not found: $build_tools/$tool" >&2; exit 1; }
done
for artifact in "$universal_apk" "$simulator_zip"; do
  test -s "$artifact" || { echo "Candidate artifact not found: $artifact" >&2; exit 1; }
done

(cd "$candidate_dir" && shasum -a 256 -c SHA256SUMS.txt)
universal_sha="$(shasum -a 256 "$universal_apk" | awk '{print $1}')"
ios_sha="$(shasum -a 256 "$simulator_zip" | awk '{print $1}')"
if [[ "$verification_mode" == 'pinned' ]]; then
  [[ "$universal_sha" == "$expected_universal_sha" ]] || { echo 'Universal APK differs from reviewed v1.2.41 candidate.' >&2; exit 1; }
  [[ "$ios_sha" == "$expected_ios_sha" ]] || { echo 'iOS archive differs from reviewed v1.2.41 candidate.' >&2; exit 1; }
fi

verify_android_apk() {
  local apk="$1" cert_sha badging permissions abis label='universal'
  "$build_tools/apksigner" verify --verbose "$apk" >/dev/null
  cert_sha="$("$build_tools/apksigner" verify --print-certs "$apk" 2>&1 | awk '/certificate SHA-256 digest:/ {print $NF; exit}')"
  [[ "$cert_sha" == "$expected_cert_sha" ]] || { echo "$label signing certificate does not match the pilot certificate." >&2; exit 1; }
  "$build_tools/zipalign" -c 4 "$apk" >/dev/null
  badging="$("$build_tools/aapt" dump badging "$apk")"
  grep -Fq "package: name='$package_id' versionCode='54' versionName='1.2.41'" <<< "$badging"
  permissions="$("$build_tools/aapt" dump permissions "$apk")"
  for forbidden in INTERNET SYSTEM_ALERT_WINDOW READ_EXTERNAL_STORAGE WRITE_EXTERNAL_STORAGE; do
    if grep -Fq "android.permission.$forbidden" <<< "$permissions"; then
      echo "$label unexpectedly requests android.permission.$forbidden." >&2
      exit 1
    fi
  done
  grep -Fq 'android.permission.RECORD_AUDIO' <<< "$permissions"
  grep -Fq 'android.permission.POST_NOTIFICATIONS' <<< "$permissions"
  abis="$(unzip -Z1 "$apk" | sed -n 's#^lib/\([^/]*\)/.*#\1#p' | sort -u | tr '\n' ' ')"
  for abi in armeabi-v7a arm64-v8a x86 x86_64; do
    grep -Fq "$abi" <<< "$abis" || { echo "Universal APK is missing ABI $abi: $abis" >&2; exit 1; }
  done
  # shellcheck disable=SC2016 # Keep embedded JavaScript single-quoted for safe shell evaluation.
  unzip -p "$apk" assets/index.android.bundle | node -e '
let data = Buffer.alloc(0);
process.stdin.on("data", chunk => { data = Buffer.concat([data, chunk]); });
process.stdin.on("end", () => {
  const source = data.toString("utf8") + data.toString("utf16le");
  const phrases = ["Secure device storage is unavailable or inconsistent", "Manage retention review", "Save review period", "Search meetings", "Open matching moment", "Keep Afterword open. Recording pauses when you leave the app.", "Show audio player", "Microphone permission needed", "offline speech installs on first use", "Both copies were kept so no meeting data is overwritten", "The older meeting database is missing but SQLite recovery files remain", "The capture may be incomplete; review it before sharing", "Review recovery", "Review required before sharing", "accessibilityViewIsModal", "Delete all saved meetings", "Synthetic samples, your local profile, and participant names will stay.", "Audio cleanup is still pending for"];
  phrases.push(`I${String.fromCodePoint(0x2019)}ve reviewed this recovery`);
  if (process.env.AFTERWORD_BUILD_AUDIENCE === "organization") {
    phrases.push(process.env.EXPO_PUBLIC_ORG_ID, process.env.EXPO_PUBLIC_ORG_PUBLIC_KEY);
  }
  for (const phrase of phrases) {
    if (!source.includes(phrase)) throw new Error(`Android bundle is missing: ${phrase}`);
  }
});
'
  printf 'Verified %s APK: %s (%s ABIs)\n' "$label" "$(shasum -a 256 "$apk" | awk '{print $1}')" "$abis"
}

verify_android_apk "$universal_apk"
unzip -t "$simulator_zip" >/dev/null
temp_dir="$(mktemp -d "${TMPDIR:-/tmp}/afterword-v1.2.41-check.XXXXXX")"
trap 'rm -rf "$temp_dir"' EXIT
ditto -x -k "$simulator_zip" "$temp_dir"
simulator_app="$temp_dir/Afterword.app"
test -d "$simulator_app" || { echo 'Simulator archive does not contain Afterword.app.' >&2; exit 1; }
codesign --verify --deep --strict "$simulator_app"
[[ "$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$simulator_app/Info.plist")" == "$package_id" ]]
[[ "$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$simulator_app/Info.plist")" == '1.2.41' ]]
[[ "$(/usr/libexec/PlistBuddy -c 'Print :CFBundleVersion' "$simulator_app/Info.plist")" == '54' ]]
node - "$simulator_app/main.jsbundle" <<'NODE'
const fs = require('node:fs');
const bundle = fs.readFileSync(process.argv[2]);
const source = bundle.toString('utf8') + bundle.toString('utf16le');
const phrases = ['Secure device storage is unavailable or inconsistent', 'Manage retention review', 'Save review period', 'Search meetings', 'Open matching moment', 'Keep Afterword open. Recording pauses when you leave the app.', 'Show audio player', 'Microphone permission needed', 'offline speech installs on first use', 'Both copies were kept so no meeting data is overwritten', 'The older meeting database is missing but SQLite recovery files remain', 'Review recovery', 'Recovery reviewed', 'I’ve reviewed this recovery', 'Review required before sharing', 'accessibilityViewIsModal', 'Delete all saved meetings', 'Synthetic samples, your local profile, and participant names will stay.', 'listen and review the transcript before sharing', 'Audio cleanup is still pending for'];
if (process.env.AFTERWORD_BUILD_AUDIENCE === 'organization') {
  phrases.push(process.env.EXPO_PUBLIC_ORG_ID, process.env.EXPO_PUBLIC_ORG_PUBLIC_KEY);
}
for (const phrase of phrases) {
  if (!source.includes(phrase)) throw new Error(`iOS Simulator bundle is missing: ${phrase}`);
}
NODE

printf 'Verified iOS simulator-target ZIP: %s\n' "$ios_sha"
printf 'Verified signing certificate: %s\n' "$expected_cert_sha"
echo 'Static artifact verification passed. No emulator or simulator was started.'

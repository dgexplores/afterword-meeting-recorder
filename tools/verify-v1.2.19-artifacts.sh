#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
candidate_dir="$repo_root/dist/afterword-v1.2.19-engineering-candidate"
apk="$candidate_dir/Afterword-Android-1.2.19.apk"
simulator_zip="$candidate_dir/Afterword-iOS-Simulator-1.2.19.zip"
expected_apk_sha='f49603546e8edb598374bba99490b33a84093a6fada8bd5bf36efae3c9ed8d0c'
expected_ios_sha='35bcf90511df4d31b9c507036052c0cff2b592fd9046756556b799669c81f949'
expected_cert_sha='abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411'
sdk_root="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$HOME/Library/Android/sdk}}"
build_tools="$(find "$sdk_root/build-tools" -mindepth 1 -maxdepth 1 -type d -print 2>/dev/null | sort -V | tail -n 1)"

for tool in shasum ditto codesign xcrun; do
  command -v "$tool" >/dev/null 2>&1 || { echo "Required tool not found: $tool" >&2; exit 1; }
done
for tool in aapt apksigner zipalign; do
  test -x "$build_tools/$tool" || { echo "Android build tool not found: $build_tools/$tool" >&2; exit 1; }
done
test -s "$apk" || { echo "Candidate APK not found: $apk" >&2; exit 1; }
test -s "$simulator_zip" || { echo "iOS Simulator archive not found: $simulator_zip" >&2; exit 1; }

(
  cd "$candidate_dir"
  shasum -a 256 -c SHA256SUMS.txt
)
apk_sha="$(shasum -a 256 "$apk" | awk '{print $1}')"
ios_sha="$(shasum -a 256 "$simulator_zip" | awk '{print $1}')"
[[ "$apk_sha" == "$expected_apk_sha" ]] || { echo 'APK differs from the reviewed v1.2.19 artifact.' >&2; exit 1; }
[[ "$ios_sha" == "$expected_ios_sha" ]] || { echo 'iOS archive differs from the reviewed v1.2.19 artifact.' >&2; exit 1; }

"$build_tools/apksigner" verify --verbose "$apk" >/dev/null
cert_sha="$("$build_tools/apksigner" verify --print-certs "$apk" 2>&1 | awk '/certificate SHA-256 digest:/ {print $NF; exit}')"
[[ "$cert_sha" == "$expected_cert_sha" ]] || { echo 'APK signing certificate does not match the pilot certificate.' >&2; exit 1; }
"$build_tools/zipalign" -c 4 "$apk" >/dev/null
badging="$("$build_tools/aapt" dump badging "$apk")"
grep -Fq "package: name='com.afterword.meetings' versionCode='32' versionName='1.2.19'" <<< "$badging"
permissions="$("$build_tools/aapt" dump permissions "$apk")"
for forbidden in INTERNET SYSTEM_ALERT_WINDOW READ_EXTERNAL_STORAGE WRITE_EXTERNAL_STORAGE; do
  if grep -Fq "android.permission.$forbidden" <<< "$permissions"; then
    echo "APK unexpectedly requests android.permission.$forbidden." >&2
    exit 1
  fi
done
grep -Fq 'android.permission.RECORD_AUDIO' <<< "$permissions"
grep -Fq 'android.permission.POST_NOTIFICATIONS' <<< "$permissions"

unzip -t "$simulator_zip" >/dev/null
temp_dir="$(mktemp -d "${TMPDIR:-/tmp}/afterword-v1.2.19-check.XXXXXX")"
trap 'rm -rf "$temp_dir"' EXIT
ditto -x -k "$simulator_zip" "$temp_dir"
simulator_app="$temp_dir/Afterword.app"
test -d "$simulator_app" || { echo 'Simulator archive does not contain Afterword.app.' >&2; exit 1; }
codesign --verify --deep --strict "$simulator_app"
[[ "$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$simulator_app/Info.plist")" == 'com.afterword.meetings' ]]
[[ "$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$simulator_app/Info.plist")" == '1.2.19' ]]
[[ "$(/usr/libexec/PlistBuddy -c 'Print :CFBundleVersion' "$simulator_app/Info.plist")" == '32' ]]
node - "$simulator_app/main.jsbundle" <<'NODE'
const fs = require('node:fs');
const bundle = fs.readFileSync(process.argv[2]);
const source = bundle.toString('utf8') + bundle.toString('utf16le');
if (!/team handoff/i.test(source)) {
  throw new Error('The iOS bundle does not include the team-handoff feature.');
}
NODE

printf 'Verified Android APK: %s\n' "$apk_sha"
printf 'Verified iOS Simulator ZIP: %s\n' "$ios_sha"
printf 'Verified signing certificate: %s\n' "$cert_sha"
echo 'Static artifact verification passed. No emulator or simulator was started.'

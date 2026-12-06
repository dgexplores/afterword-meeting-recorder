#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
candidate_dir="$repo_root/dist/afterword-v1.2.15-engineering-candidate"
apk="$candidate_dir/Afterword-Android-1.2.15.apk"
manifest="$candidate_dir/SHA256SUMS.txt"
expected_version_code='28'
apk_sha256='3ae063ae35c55abeff7beb7440394f7f894bafdf468ff8afbe7f409c1392e74a'

if ! command -v adb >/dev/null 2>&1; then
  echo 'Android Platform Tools (adb) are required. Install Android Studio Platform Tools and retry.' >&2
  exit 1
fi
if ! command -v shasum >/dev/null 2>&1; then
  echo 'shasum is required to verify the candidate APK.' >&2
  exit 1
fi
if [[ ! -s "$apk" || ! -s "$manifest" ]]; then
  echo 'The local v1.2.15 candidate APK or checksum manifest is missing.' >&2
  exit 1
fi

manifest_hash="$(awk '$2 == "Afterword-Android-1.2.15.apk" { print $1 }' "$manifest")"
if [[ "$manifest_hash" != "$apk_sha256" ]]; then
  echo 'The checksum manifest does not match the pinned v1.2.15 APK.' >&2
  exit 1
fi
actual_hash="$(shasum -a 256 "$apk" | awk '{ print $1 }')"
if [[ "$actual_hash" != "$apk_sha256" ]]; then
  echo 'The APK checksum does not match SHA256SUMS.txt; installation stopped.' >&2
  exit 1
fi

attached_devices=()
while IFS= read -r attached_device; do
  attached_devices+=("$attached_device")
done < <(adb devices | awk 'NR > 1 && $2 == "device" { print $1 }')
if (( ${#attached_devices[@]} != 1 )); then
  echo "Connect one Android phone by USB, enable USB debugging, and authorize this computer. Found ${#attached_devices[@]} authorized device(s)." >&2
  exit 1
fi
device="${attached_devices[0]}"

printf 'Verified candidate SHA-256: %s\n' "$actual_hash"
printf 'Installing Afterword 1.2.15 (versionCode %s) on %s with an in-place update.\n' "$expected_version_code" "$device"
echo 'No uninstall or data wipe will be attempted.'
adb -s "$device" install -r "$apk"
echo 'Install completed. Open Afterword on the phone and use synthetic samples only.'

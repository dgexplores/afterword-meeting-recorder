#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
candidate_dir="$repo_root/dist/afterword-v1.2.15-engineering-candidate"
apk="$candidate_dir/Afterword-Android-1.2.15.apk"
manifest="$candidate_dir/SHA256SUMS.txt"
expected_version_code='28'
apk_sha256='5426e3bcd92f4680dde3405a280add3f110df02d0c706219f6ab3301db8a8538'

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

manifest_hash="$(awk '{ filename = $2; sub(/^\.\//, "", filename) } filename == "Afterword-Android-1.2.15.apk" { print $1 }' "$manifest")"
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
if [[ "$device" == *:* ]]; then
  echo 'A Wi-Fi paired device was found. Connect the Android phone with a USB data cable instead.' >&2
  exit 1
fi
is_emulator="$(adb -s "$device" shell getprop ro.kernel.qemu | tr -d '\r')"
if [[ "$is_emulator" == '1' ]]; then
  echo 'An Android emulator was found. Connect a physical phone by USB for this install.' >&2
  exit 1
fi

printf 'Verified candidate SHA-256: %s\n' "$actual_hash"
printf 'Installing Afterword 1.2.15 (versionCode %s) on USB device %s with an in-place update.\n' "$expected_version_code" "$device"
echo 'No uninstall or data wipe will be attempted.'
adb -s "$device" install -r "$apk"
echo 'Install completed. Open Afterword on the phone and use synthetic samples only.'

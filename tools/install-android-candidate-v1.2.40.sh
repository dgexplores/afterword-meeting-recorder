#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
candidate_dir="$repo_root/dist/afterword-v1.2.40-engineering-candidate"
universal_apk="$candidate_dir/Afterword-Android-1.2.40.apk"
manifest="$candidate_dir/SHA256SUMS.txt"
expected_version_code='53'
universal_sha256='1786318af0f2ad6dabc3f169eafa53d92e87cebe40e060f9cc788e5729195549'

if ! command -v adb >/dev/null 2>&1; then
  echo 'Android Platform Tools (adb) are required. Install Android Studio Platform Tools and retry.' >&2
  exit 1
fi
if ! command -v shasum >/dev/null 2>&1; then
  echo 'shasum is required to verify the candidate APK.' >&2
  exit 1
fi
if [[ ! -s "$universal_apk" || ! -s "$manifest" ]]; then
  echo 'The local v1.2.40 universal APK or checksum manifest is missing.' >&2
  exit 1
fi

manifest_universal_hash="$(awk '{ filename = $2; sub(/^\.\//, "", filename) } filename == "Afterword-Android-1.2.40.apk" { print $1 }' "$manifest")"
if [[ "$manifest_universal_hash" != "$universal_sha256" ]]; then
  echo 'The checksum manifest does not match the pinned v1.2.40 APK.' >&2
  exit 1
fi
actual_universal_hash="$(shasum -a 256 "$universal_apk" | awk '{ print $1 }')"
if [[ "$actual_universal_hash" != "$universal_sha256" ]]; then
  echo 'The APK checksum does not match SHA256SUMS.txt; installation stopped.' >&2
  exit 1
fi

device_states="$(adb devices | awk 'NR > 1 && NF >= 2 { print $1, $2 }')"
attached_devices=()
while IFS= read -r attached_device; do
  attached_devices+=("$attached_device")
done < <(printf '%s\n' "$device_states" | awk '$2 == "device" { print $1 }')
if (( ${#attached_devices[@]} != 1 )); then
  if grep -q ' unauthorized$' <<< "$device_states"; then
    echo 'ADB can see the phone, but it is not authorized. Unlock it and approve the “Allow USB debugging?” prompt, then retry.' >&2
  elif grep -q ' offline$' <<< "$device_states"; then
    echo 'ADB can see the phone, but it is offline. Reconnect the USB cable, unlock the phone, and retry.' >&2
  elif [[ -z "$device_states" ]]; then
    echo 'ADB sees no USB device. Use a data-capable cable, unlock the phone, enable USB debugging, and set USB mode to File transfer if prompted.' >&2
  else
    echo "Connect exactly one authorized Android phone by USB. ADB reports: $device_states" >&2
  fi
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

apk="$universal_apk"
actual_hash="$actual_universal_hash"
printf 'Verified candidate SHA-256: %s\n' "$actual_hash"
printf 'Installing Afterword 1.2.40 (universal ABI, versionCode %s) on USB device %s with an in-place update.\n' "$expected_version_code" "$device"
echo 'No uninstall or data wipe will be attempted.'
adb -s "$device" install -r "$apk"
echo 'Install completed. Open Afterword on the phone and use synthetic samples only.'

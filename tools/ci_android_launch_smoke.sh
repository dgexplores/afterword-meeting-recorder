#!/usr/bin/env bash
set -euo pipefail

apk_path=${1:?usage: ci_android_launch_smoke.sh APK_PATH EVIDENCE_DIR}
evidence_dir=${2:?usage: ci_android_launch_smoke.sh APK_PATH EVIDENCE_DIR}
fixture_path=${3:?usage: ci_android_launch_smoke.sh APK_PATH EVIDENCE_DIR HINDI_FIXTURE_WAV}
mkdir -p "$evidence_dir"
test -s "$fixture_path"

adb root >/dev/null
adb wait-for-device
adb logcat -c
log_file="$evidence_dir/logcat.txt"
adb logcat -s ReactNativeJS:V AndroidRuntime:E ActivityManager:W ActivityTaskManager:W > "$log_file" &
logcat_pid=$!
cleanup() {
  kill "$logcat_pid" >/dev/null 2>&1 || true
}
trap cleanup EXIT

adb install -r "$apk_path"
api_level=$(adb shell getprop ro.build.version.sdk | tr -d '\r')
app_documents=/data/user/0/com.afterword.meetings/files
adb shell mkdir -p "$app_documents"
adb push "$fixture_path" "$app_documents/afterword-shruti-hi-smoke.wav" >/dev/null
app_uid=$(adb shell stat -c %u /data/user/0/com.afterword.meetings | tr -d '\r')
adb shell chown "$app_uid:$app_uid" "$app_documents/afterword-shruti-hi-smoke.wav"
adb shell chmod 600 "$app_documents/afterword-shruti-hi-smoke.wav"
adb shell am start -W -n com.afterword.meetings/.MainActivity \
  -a android.intent.action.MAIN -c android.intent.category.LAUNCHER --ez afterword.offlineSmoke true

window_xml="$evidence_dir/window.xml"
screen="$evidence_dir/Afterword-Android-API${api_level}.png"
ready=false
capture_hierarchy() {
  adb shell uiautomator dump /sdcard/afterword-window.xml >/dev/null 2>&1 || true
  adb pull /sdcard/afterword-window.xml "$window_xml" >/dev/null 2>&1 || true
}
for _ in $(seq 1 60); do
  capture_hierarchy
  if [[ -s "$window_xml" ]] && grep -Eq 'Meeting desk|Set up this device|Test offline speech with synthetic clips' "$window_xml"; then
    ready=true
    break
  fi
  if [[ -s "$window_xml" ]] && grep -q "System UI isn't responding" "$window_xml"; then
    wait_point=$(python3 - "$window_xml" <<'PY'
import re
import sys
import xml.etree.ElementTree as ET

root = ET.parse(sys.argv[1]).getroot()
for node in root.iter("node"):
    if node.get("text") == "Wait":
        bounds = re.fullmatch(r"\[(\d+),(\d+)\]\[(\d+),(\d+)\]", node.get("bounds", ""))
        if bounds:
            left, top, right, bottom = map(int, bounds.groups())
            print(f"{(left + right) // 2},{(top + bottom) // 2}")
            break
PY
    )
    if [[ -n "$wait_point" ]]; then
      IFS=, read -r wait_x wait_y <<< "$wait_point"
      adb shell input tap "$wait_x" "$wait_y"
    fi
  fi
  sleep 2
done

if [[ "$ready" != true ]]; then
  adb exec-out screencap -p > "$evidence_dir/Afterword-Android-API${api_level}-startup-failure.png"
  echo "Afterword did not expose its home or profile setup screen in the UI hierarchy." >&2
  tail -100 "$log_file" >&2
  exit 1
fi

echo "Waiting for first-run model setup and on-device speech smoke..."

workflow_ok=false
for _ in $(seq 1 180); do
  if grep -q 'AFTERWORD_OFFLINE_SMOKE_ERROR' "$log_file"; then
    echo "The bundled offline speech self-test reported an error:" >&2
    tail -20 "$log_file" >&2
    exit 1
  fi
  if grep -q 'AFTERWORD_OFFLINE_SMOKE_COMPLETE' "$log_file" &&
      grep -q 'Short English clip' "$log_file" &&
      grep -q 'Two-speaker English meeting' "$log_file" &&
      grep -q '2 speakers' "$log_file" &&
      grep -q 'timed words' "$log_file" &&
      grep -Eq 'Shruti Hindi · Cactus · WER (0|[1-3]?[0-9]|40)% · 1 speaker · [1-9][0-9]* timed words' "$log_file"; then
    # The app emits the completion marker only after the encrypted partial
    # recovery, meeting deletion, and audio integrity assertions have passed.
    workflow_ok=true
    break
  fi
  sleep 3
done

adb exec-out screencap -p > "$screen"
if [[ "$workflow_ok" != true ]]; then
  echo "Offline speech check did not report two speakers and timed words." >&2
  tail -30 "$log_file" >&2
  exit 1
fi
if grep -Eq 'Unable to load script|ReactNativeJS.*(Invariant Violation|Unhandled JS Exception)' "$log_file" ||
    (grep -q 'FATAL EXCEPTION' "$log_file" &&
      grep -A 6 'FATAL EXCEPTION' "$log_file" | grep -q 'Process: com.afterword.meetings'); then
  echo "Android logcat contains a fatal application error." >&2
  exit 1
fi
if [[ ! -s "$screen" ]]; then
  echo "Android emulator screenshot was not captured." >&2
  exit 1
fi

echo "Android API ${api_level} passed bundled English ASR, two-speaker diarization, timed-word, and Shruti Hindi smoke checks."

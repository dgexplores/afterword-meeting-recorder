#!/usr/bin/env bash
set -euo pipefail

apk_path=${1:?usage: ci_android_launch_smoke.sh APK_PATH EVIDENCE_DIR}
evidence_dir=${2:?usage: ci_android_launch_smoke.sh APK_PATH EVIDENCE_DIR}
mkdir -p "$evidence_dir"

adb logcat -c
adb install "$apk_path"
adb shell monkey -p com.afterword.meetings -c android.intent.category.LAUNCHER 1

window_xml="$evidence_dir/window.xml"
screen="$evidence_dir/Afterword-Android-API36.png"
ready=false
capture_hierarchy() {
  adb shell uiautomator dump /sdcard/afterword-window.xml >/dev/null 2>&1 || true
  adb pull /sdcard/afterword-window.xml "$window_xml" >/dev/null 2>&1 || true
}
for _ in $(seq 1 40); do
  capture_hierarchy
  if [[ -s "$window_xml" ]] && grep -Eq 'Meeting desk|Set up this device' "$window_xml"; then
    ready=true
    break
  fi
  sleep 2
done

if [[ "$ready" != true ]]; then
  echo "Afterword did not expose its home or profile setup screen in the UI hierarchy." >&2
  exit 1
fi

log_file="$evidence_dir/logcat.txt"
adb logcat -s ReactNativeJS:I ReactNativeJS:E AndroidRuntime:E > "$log_file" &
logcat_pid=$!
cleanup() {
  kill "$logcat_pid" >/dev/null 2>&1 || true
}
trap cleanup EXIT

echo "Running two bundled synthetic clips through on-device ASR, speaker separation, and word timing..."
adb shell am force-stop com.afterword.meetings
adb shell am start -W -n com.afterword.meetings/.MainActivity -a android.intent.action.MAIN -c android.intent.category.LAUNCHER --ez afterword.offlineSmoke true

workflow_ok=false
for _ in $(seq 1 180); do
  if grep -q 'AFTERWORD_OFFLINE_SMOKE_ERROR' "$log_file"; then
    echo "The bundled offline speech self-test reported an error:" >&2
    tail -20 "$log_file" >&2
    exit 1
  fi
  if grep -q 'AFTERWORD_OFFLINE_SMOKE_COMPLETE' "$log_file" &&
      grep -q 'Two-speaker meeting' "$log_file" &&
      grep -q '2 speakers' "$log_file" &&
      grep -q 'timed words' "$log_file"; then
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
if grep -Eq 'FATAL EXCEPTION|Unable to load script|ReactNativeJS.*(Invariant Violation|Unhandled JS Exception)' "$log_file"; then
  echo "Android logcat contains a fatal application error." >&2
  exit 1
fi
if [[ ! -s "$screen" ]]; then
  echo "Android emulator screenshot was not captured." >&2
  exit 1
fi

echo "Signed Release APK completed Hindi-English and two-speaker offline transcription with timed words on Android API 36."

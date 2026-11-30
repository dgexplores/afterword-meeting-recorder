#!/usr/bin/env bash
set -euo pipefail

apk_path=${1:?usage: ci_android_launch_smoke.sh APK_PATH EVIDENCE_DIR}
evidence_dir=${2:?usage: ci_android_launch_smoke.sh APK_PATH EVIDENCE_DIR}
mkdir -p "$evidence_dir"

adb install "$apk_path"
adb shell monkey -p com.afterword.meetings -c android.intent.category.LAUNCHER 1

window_xml="$evidence_dir/window.xml"
screen="$evidence_dir/Afterword-Android-API36.png"
ready=false
for _ in $(seq 1 40); do
  adb shell uiautomator dump /sdcard/afterword-window.xml >/dev/null 2>&1 || true
  adb pull /sdcard/afterword-window.xml "$window_xml" >/dev/null 2>&1 || true
  if [[ -s "$window_xml" ]] && grep -Eq 'Meeting desk|Set up this device' "$window_xml"; then
    ready=true
    break
  fi
  sleep 2
done

adb exec-out screencap -p > "$screen"
adb logcat -d -s AndroidRuntime:E ReactNativeJS:E > "$evidence_dir/logcat.txt"

if [[ "$ready" != true ]]; then
  echo "Afterword did not expose its home or profile setup screen in the UI hierarchy." >&2
  exit 1
fi
if grep -Eq 'FATAL EXCEPTION|Unable to load script|ReactNativeJS.*(Invariant Violation|Unhandled JS Exception)' "$evidence_dir/logcat.txt"; then
  echo "Android logcat contains a startup-fatal application error." >&2
  exit 1
fi
if [[ ! -s "$screen" ]]; then
  echo "Android emulator screenshot was not captured." >&2
  exit 1
fi

echo "Signed Release APK installed and exposed the Afterword setup/home screen on Android API 36."

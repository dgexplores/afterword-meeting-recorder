#!/usr/bin/env bash
set -euo pipefail
cd "$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
: "${EXPO_PUBLIC_ORG_ID:?Set the institute ID}"
: "${EXPO_PUBLIC_ORG_PUBLIC_KEY:?Set the institute public key}"
: "${AFTERWORD_APPLE_TEAM_ID:?Set the Apple team ID}"
: "${AFTERWORD_APPLE_PROFILE:?Set the installed provisioning profile name}"
: "${AFTERWORD_IOS_EXPORT_OPTIONS_PLIST:?Set the approved export options plist path}"
[[ -f "$AFTERWORD_IOS_EXPORT_OPTIONS_PLIST" ]] || { echo 'Export options plist not found.' >&2; exit 1; }
[[ "$AFTERWORD_APPLE_TEAM_ID" =~ ^[A-Z0-9]{10}$ ]] || { echo 'Invalid Apple team ID.' >&2; exit 1; }
export AFTERWORD_BUILD_AUDIENCE=organization EXPO_PUBLIC_ACCESS_MODE=organization
node --input-type=module <<'NODE'
import { validOrganizationConfig } from './src/enrollment.mjs';
if (!validOrganizationConfig(process.env.EXPO_PUBLIC_ORG_ID, process.env.EXPO_PUBLIC_ORG_PUBLIC_KEY)) {
  throw new Error('Invalid institute configuration.');
}
NODE
python3 - "$AFTERWORD_IOS_EXPORT_OPTIONS_PLIST" "$AFTERWORD_APPLE_TEAM_ID" <<'PY'
import plistlib, sys
with open(sys.argv[1], 'rb') as f: options = plistlib.load(f)
if options.get('destination') != 'export':
    raise SystemExit('Export options must explicitly set destination to export. Upload is disabled.')
if options.get('teamID') != sys.argv[2]:
    raise SystemExit('Export options teamID must match the approved team.')
if options.get('method') not in ('release-testing', 'debugging', 'enterprise', 'ad-hoc', 'development'):
    raise SystemExit('Use an approved internal distribution export method.')
PY
out="$PWD/dist/afterword-v1.2.42-organization-signed-ios"
mkdir -p "$out"
npx expo prebuild --clean --platform ios
xcodebuild -workspace ios/Afterword.xcworkspace -scheme Afterword -configuration Release \
  -destination 'generic/platform=iOS' -archivePath "$out/Afterword.xcarchive" \
  DEVELOPMENT_TEAM="$AFTERWORD_APPLE_TEAM_ID" CODE_SIGN_STYLE=Manual \
  PROVISIONING_PROFILE_SPECIFIER="$AFTERWORD_APPLE_PROFILE" archive
xcodebuild -exportArchive -archivePath "$out/Afterword.xcarchive" \
  -exportPath "$out/export" -exportOptionsPlist "$AFTERWORD_IOS_EXPORT_OPTIONS_PLIST"
ipa="$out/export/Afterword.ipa"
[[ -s "$ipa" ]] || { echo 'Expected Afterword.ipa was not exported.' >&2; exit 1; }
scratch="$(mktemp -d "${TMPDIR:-/tmp}/afterword-ipa-check.XXXXXX")"
trap 'python3 -c "import shutil,sys; shutil.rmtree(sys.argv[1])" "$scratch"' EXIT
ditto -x -k "$ipa" "$scratch"
app="$scratch/Payload/Afterword.app"
codesign --verify --deep --strict "$app"
[[ "$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$app/Info.plist")" == 'com.afterword.meetings.institute' ]]
[[ "$(/usr/libexec/PlistBuddy -c 'Print :CFBundleShortVersionString' "$app/Info.plist")" == '1.2.42' ]]
[[ "$(/usr/libexec/PlistBuddy -c 'Print :CFBundleVersion' "$app/Info.plist")" == '55' ]]
security cms -D -i "$app/embedded.mobileprovision" > "$scratch/profile.plist"
[[ "$(/usr/libexec/PlistBuddy -c 'Print :TeamIdentifier:0' "$scratch/profile.plist")" == "$AFTERWORD_APPLE_TEAM_ID" ]]
codesign -d --verbose=4 "$app" 2>&1 | grep -Fq "TeamIdentifier=$AFTERWORD_APPLE_TEAM_ID"
codesign -d --entitlements :- "$app" > "$scratch/entitlements.plist" 2>/dev/null
codesign -d --extract-certificates "$scratch/signing-cert-" "$app" 2>/dev/null
python3 tools/verify-ios-provisioning.py --profile "$scratch/profile.plist" \
  --entitlements "$scratch/entitlements.plist" --certificate "$scratch/signing-cert-0" \
  --team "$AFTERWORD_APPLE_TEAM_ID" --bundle com.afterword.meetings.institute
node --input-type=module - "$app/main.jsbundle" <<'NODECHECK'
import { readFileSync } from 'node:fs';
const bundle = readFileSync(process.argv[2]);
const text = bundle.toString('utf8') + bundle.toString('utf16le');
for (const value of [process.env.EXPO_PUBLIC_ORG_ID, process.env.EXPO_PUBLIC_ORG_PUBLIC_KEY]) {
  if (!value || !text.includes(value)) throw new Error('Signed IPA is missing institute configuration.');
}
NODECHECK
shasum -a 256 "$ipa" > "$out/SHA256SUMS.txt"
echo "Signed internal-distribution IPA verified at $ipa. No upload or device launch was performed."

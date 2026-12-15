import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';

test('iOS provisioning checks reject expired, mismatched and untrusted signing material', () => {
  const output = execFileSync('python3', ['-B', '-c', `
import datetime, importlib.util
spec = importlib.util.spec_from_file_location("provisioning", "tools/verify-ios-provisioning.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
now = datetime.datetime(2026, 1, 1, tzinfo=datetime.timezone.utc)
team, bundle = "ABCDE12345", "com.afterword.meetings.institute"
ent = {"application-identifier": team + "." + bundle, "com.apple.developer.team-identifier": team}
profile = {"ExpirationDate": datetime.datetime(2027, 1, 1), "TeamIdentifier": [team],
           "ApplicationIdentifierPrefix": [team], "Entitlements": ent.copy(),
           "DeveloperCertificates": [b"certificate"]}
module.verify(profile, ent, b"certificate", team, bundle, now)
cases = [
    ({**profile, "ExpirationDate": datetime.datetime(2025, 1, 1)}, ent, b"certificate"),
    ({**profile, "TeamIdentifier": ["OTHER"]}, ent, b"certificate"),
    ({**profile, "Entitlements": {**ent, "application-identifier": team + ".*"}}, ent, b"certificate"),
    (profile, {**ent, "application-identifier": "OTHER"}, b"certificate"),
    (profile, {**ent, "com.apple.developer.team-identifier": "OTHER"}, b"certificate"),
    (profile, {**ent, "get-task-allow": True}, b"certificate"),
    (profile, ent, b"other"),
]
for p, e, cert in cases:
    try:
        module.verify(p, e, cert, team, bundle, now)
    except ValueError:
        continue
    raise AssertionError("Invalid signing material accepted")
print("verified")
`], { encoding: 'utf8' });
  assert.equal(output.trim(), 'verified');
});

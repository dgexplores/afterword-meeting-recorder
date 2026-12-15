import assert from 'node:assert/strict';
import test from 'node:test';
import { collectIosEvidence } from '../tools/collect-ios-device-evidence.mjs';

const expected = { audience: 'organization', bundleId: 'com.afterword.meetings.institute', version: '1.2.41', build: '54' };
function fixture({ hardware = {}, connection = {}, apps, count = 1 } = {}) {
  const calls = [];
  const device = { identifier: 'PRIVATE_DEVICE_ID',
    hardwareProperties: { reality: 'physical', platform: 'iOS', deviceType: 'iPhone', marketingName: 'iPhone', ...hardware },
    connectionProperties: { tunnelState: 'connected', transportType: 'wired', pairingState: 'paired', ...connection },
    deviceProperties: { osVersionNumber: '18.0', name: 'PRIVATE_NAME' } };
  return { calls, query(args) {
    calls.push(args);
    if (args[0] === 'list') return { result: { devices: Array.from({ length: count }, () => device) } };
    return { result: { apps: apps ?? [{ bundleIdentifier: expected.bundleId, version: '1.2.41', bundleVersion: '54', url: 'PRIVATE_PATH' }] } };
  } };
}
test('collects read-only iPhone metadata without identifiers or raw paths', () => {
  const f = fixture();
  const report = collectIosEvidence(f.query, expected);
  assert.equal(report.versionMatches, true);
  assert.doesNotMatch(JSON.stringify(report), /PRIVATE_/);
  assert.deepEqual(f.calls[0], ['list', 'devices', '--json-output', '-', '--quiet']);
  assert.deepEqual(f.calls[1].slice(0, 4), ['device', 'info', 'apps', '--device']);
});
test('rejects simulated, wireless, unpaired, ambiguous and non-iPhone devices', () => {
  for (const options of [{ hardware: { reality: 'simulated' } }, { hardware: { deviceType: 'iPad' } },
    { connection: { transportType: 'localNetwork' } }, { connection: { pairingState: 'unpaired' } },
    { connection: { tunnelState: 'disconnected' } }, { count: 2 }, { count: 0 }]) {
    const f = fixture(options);
    assert.throws(() => collectIosEvidence(f.query, expected));
    assert.equal(f.calls.length, 1);
  }
});
test('missing or mismatched installed builds do not pass', () => {
  for (const apps of [[], [{ bundleIdentifier: expected.bundleId, version: '1.2.40', bundleVersion: '53' }]]) {
    assert.equal(collectIosEvidence(fixture({ apps }).query, expected).versionMatches, false);
  }
});
test('reads current Xcode properties and ignores deprecated fields when present', () => {
  const device = { identifier: 'PRIVATE_DEVICE_ID',
    properties: {
      hardware: { reality: 'physical', platform: 'iOS', deviceType: 'iPhone', marketingName: 'iPhone' },
      connection: { state: 'connected', transportType: 'wired', pairingState: 'paired' },
      software: { osVersionNumber: { stringValue: '18.2' } },
    },
    hardwareProperties: { reality: 'simulated' },
  };
  const query = args => args[0] === 'list' ? { result: { devices: [device] } } :
    { result: { apps: [{ bundleIdentifier: expected.bundleId, version: expected.version, bundleVersion: expected.build }] } };
  const report = collectIosEvidence(query, expected);
  assert.equal(report.iosVersion, '18.2');
  assert.equal(report.versionMatches, true);
  assert.doesNotMatch(JSON.stringify(report), /PRIVATE_/);
});
test('rejects a simulated device even when deprecated fields claim physical', () => {
  const device = { identifier: 'PRIVATE_DEVICE_ID',
    properties: { hardware: { reality: 'simulated' }, connection: { state: 'connected' } },
    hardwareProperties: { reality: 'physical' }, connectionProperties: { tunnelState: 'connected' } };
  assert.throws(() => collectIosEvidence(() => ({ result: { devices: [device] } }), expected));
});

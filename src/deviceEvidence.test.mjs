import assert from 'node:assert/strict';
import test from 'node:test';
import { collectAndroidEvidence } from '../tools/collect-android-device-evidence.mjs';

const expected = { audience: 'organization', packageId: 'com.afterword.meetings.institute', version: '1.2.41', versionCode: 54 };
function fixture(overrides = {}) {
  const calls = [];
  const responses = {
    devices: 'List of devices attached\nSECRET_SERIAL device\n',
    'get-devpath': 'usb:1-2',
    'shell getprop ro.kernel.qemu': '', 'shell getprop ro.boot.qemu': '',
    'shell getprop ro.crypto.state': 'encrypted', 'shell getprop ro.crypto.type': 'file',
    'shell getprop ro.product.manufacturer': 'Example', 'shell getprop ro.product.model': 'Phone',
    'shell getprop ro.build.version.release': '15', 'shell getprop ro.build.version.sdk': '35',
    'shell getprop ro.build.version.security_patch': '2026-11-01',
    ['shell dumpsys package ' + expected.packageId]: 'versionCode=54 minSdk=24\nversionName=1.2.41',
    'shell dumpsys battery': 'level: 82\ntemperature: 310',
    ...overrides,
  };
  return { calls, adb(args) {
    calls.push(args);
    const key = args[0] === 'devices' ? 'devices' : args.slice(2).join(' ');
    if (!(key in responses)) throw Error('Unexpected command');
    return responses[key];
  } };
}
test('collects only read-only metadata without exposing serial or raw dumps', () => {
  const f = fixture();
  const result = collectAndroidEvidence(f.adb, expected);
  assert.equal(result.versionMatches, true);
  assert.equal(result.deviceEncryptionReported, true);
  assert.deepEqual(result.battery, { levelPercent: 82, temperatureTenthsC: 310 });
  assert.doesNotMatch(JSON.stringify(result), /SECRET_SERIAL/);
  assert.ok(f.calls.every(args => args[0] === 'devices' || args[0] === '-s' &&
    (args[2] === 'get-devpath' || args[2] === 'shell' && ['getprop', 'dumpsys'].includes(args[3]))));
});
test('rejects emulators, network transports and ambiguous devices before collecting', () => {
  for (const overrides of [
    { devices: 'List of devices attached\nemulator-5554 device\n' },
    { devices: 'List of devices attached\n192.0.2.1:5555 device\n' },
    { devices: 'List of devices attached\nA device\nB unauthorized\n' },
    { 'get-devpath': 'unknown' }, { 'shell getprop ro.kernel.qemu': '1' },
  ]) assert.throws(() => collectAndroidEvidence(fixture(overrides).adb, expected));
});
test('reports mismatched versions and unencrypted devices without claiming success', () => {
  const f = fixture({ 'shell getprop ro.crypto.state': 'unencrypted',
    ['shell dumpsys package ' + expected.packageId]: 'versionCode=53\nversionName=1.2.40' });
  const result = collectAndroidEvidence(f.adb, expected);
  assert.equal(result.versionMatches, false);
  assert.equal(result.deviceEncryptionReported, false);
});

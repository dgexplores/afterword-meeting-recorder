#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

/** Read-only CoreDevice queries. Device identifiers are used only for routing. */
export function collectIosEvidence(devicectl, expected) {
  const list = devicectl(['list', 'devices', '--json-output', '-', '--quiet']);
  if (!Array.isArray(list?.result?.devices)) throw new Error('Unexpected device list.');
  // Current Xcode exposes properties.*. Older versions use the legacy fields.
  const normalized = list.result.devices.map(device => ({
    identifier: device?.identifier,
    hardware: device?.properties?.hardware ?? device?.hardwareProperties,
    connection: device?.properties?.connection ?? device?.connectionProperties,
    software: device?.properties?.software ?? device?.deviceProperties,
  }));
  const connected = normalized.filter(d => (d.connection?.state ?? d.connection?.tunnelState) === 'connected' &&
    d.hardware?.reality !== 'simulated');
  if (connected.length !== 1) throw new Error('Connect exactly one paired physical iPhone over USB.');
  const device = connected[0];
  const { hardware, connection } = device;
  if (hardware?.reality !== 'physical' || hardware?.platform !== 'iOS' || hardware?.deviceType !== 'iPhone' ||
      connection?.transportType !== 'wired' || connection?.pairingState !== 'paired' || !device.identifier) {
    throw new Error('Connect exactly one paired physical iPhone over USB.');
  }
  const apps = devicectl(['device', 'info', 'apps', '--device', device.identifier,
    '--bundle-id', expected.bundleId, '--json-output', '-', '--quiet']);
  if (!Array.isArray(apps?.result?.apps)) throw new Error('Unexpected installed app list.');
  const matches = apps.result.apps.filter(app => app.bundleIdentifier === expected.bundleId);
  const app = matches.length === 1 ? matches[0] : null;
  const installed = app ? { version: app.version ?? null, build: app.bundleVersion ?? null } : null;
  return {
    collectedAt: new Date().toISOString(), audience: expected.audience, bundleId: expected.bundleId,
    usbPhysicalCheck: true, model: hardware.marketingName ?? null,
    iosVersion: device.software?.osVersionNumber?.stringValue ?? device.software?.osVersionNumber ?? null,
    installed, expected: { version: expected.version, build: expected.build },
    versionMatches: installed?.version === expected.version && installed?.build === expected.build,
    scope: 'Read-only device and app metadata. Signing, passcode policy, recording, playback, consent, recovery, deletion and accessibility require separate checks.',
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { values } = parseArgs({ options: { audience: { type: 'string', default: 'organization' } } });
    if (!['demo', 'organization'].includes(values.audience)) throw new Error('Choose demo or organization.');
    const config = JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8')).expo;
    const expected = { audience: values.audience, version: config.version, build: config.ios.buildNumber,
      bundleId: values.audience === 'organization' ? 'com.afterword.meetings.institute' : config.ios.bundleIdentifier };
    const devicectl = args => JSON.parse(execFileSync('xcrun', ['devicectl', ...args],
      { encoding: 'utf8', timeout: 30000, maxBuffer: 8 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] }));
    const report = collectIosEvidence(devicectl, expected);
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
    if (!report.versionMatches) process.exitCode = 1;
  } catch (error) {
    const safe = ['Choose demo or organization.', 'Connect exactly one paired physical iPhone over USB.',
      'Unexpected device list.', 'Unexpected installed app list.'];
    process.stderr.write((safe.includes(error.message) ? error.message :
      'iPhone evidence collection failed. Check Xcode and device pairing.') + '\n');
    process.exitCode = 1;
  }
}

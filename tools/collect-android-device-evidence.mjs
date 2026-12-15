#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

/** Read-only collection. The serial is used for adb routing and never returned. */
export function collectAndroidEvidence(adb, expected) {
  const listing = adb(['devices']).split(/\r?\n/).slice(1)
    .map(line => line.trim().split(/\s+/)).filter(parts => parts.length >= 2);
  const authorized = listing.filter(parts => parts[1] === 'device');
  if (authorized.length !== 1 || listing.length !== 1) throw new Error('Connect exactly one authorized USB Android phone.');
  const serial = authorized[0][0];
  if (serial.includes(':') || serial.startsWith('emulator-')) throw new Error('Wireless devices and emulators are excluded.');
  const query = args => adb(['-s', serial, ...args]).trim();
  const prop = name => query(['shell', 'getprop', name]);
  const path = query(['get-devpath']);
  if (!path.startsWith('usb:') || prop('ro.kernel.qemu') === '1' || prop('ro.boot.qemu') === '1') {
    throw new Error('A physical USB phone could not be confirmed.');
  }
  const packageInfo = query(['shell', 'dumpsys', 'package', expected.packageId]);
  const versionName = /\bversionName=([^\s]+)/.exec(packageInfo)?.[1] ?? null;
  const versionCode = /\bversionCode=(\d+)/.exec(packageInfo)?.[1] ?? null;
  const battery = query(['shell', 'dumpsys', 'battery']);
  const number = (text, key) => {
    const match = new RegExp('^\\s*' + key + ':\\s*(\\d+)', 'm').exec(text);
    return match ? Number(match[1]) : null;
  };
  const encryption = prop('ro.crypto.state');
  const encryptionType = prop('ro.crypto.type');
  const installed = versionName !== null && versionCode !== null;
  const matches = installed && versionName === expected.version && versionCode === String(expected.versionCode);
  return {
    collectedAt: new Date().toISOString(),
    audience: expected.audience,
    packageId: expected.packageId,
    usbPhysicalCheck: true,
    manufacturer: prop('ro.product.manufacturer'),
    model: prop('ro.product.model'),
    androidVersion: prop('ro.build.version.release'),
    sdk: prop('ro.build.version.sdk'),
    securityPatch: prop('ro.build.version.security_patch'),
    encryption, encryptionType,
    battery: { levelPercent: number(battery, 'level'), temperatureTenthsC: number(battery, 'temperature') },
    installed: installed ? { versionName, versionCode } : null,
    expected: { versionName: expected.version, versionCode: String(expected.versionCode) },
    versionMatches: matches,
    deviceEncryptionReported: encryption === 'encrypted',
    scope: 'Read-only device and package metadata. Recording, playback, consent, lock, recovery, deletion, accessibility and update behavior require separate physical tests.',
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { values } = parseArgs({ options: { audience: { type: 'string', default: 'demo' } } });
    if (!['demo', 'organization'].includes(values.audience)) throw new Error('Choose demo or organization.');
    const config = JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8')).expo;
    const expected = { audience: values.audience, version: config.version, versionCode: config.android.versionCode,
      packageId: values.audience === 'organization' ? 'com.afterword.meetings.institute' : 'com.afterword.meetings' };
    const adb = args => execFileSync('adb', args, { encoding: 'utf8', timeout: 15000, maxBuffer: 4 * 1024 * 1024 });
    const report = collectAndroidEvidence(adb, expected);
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
    if (!report.versionMatches || !report.deviceEncryptionReported) process.exitCode = 1;
  } catch (error) {
    // Do not print adb output, which can contain a device serial.
    process.stderr.write((error.message?.startsWith('Connect exactly') || error.message?.startsWith('Wireless') ||
      error.message?.startsWith('A physical') || error.message?.startsWith('Choose demo'))
      ? error.message + '\n' : 'Device evidence collection failed. Check adb and USB authorization.\n');
    process.exitCode = 1;
  }
}

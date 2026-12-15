import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import test from 'node:test';
import { encodeEnrollmentPayload, formatEnrollmentToken, validOrganizationConfig, verifyEnrollment } from './enrollment.mjs';

const { privateKey, publicKey } = generateKeyPairSync('ed25519');
const publicHex = publicKey.export({ format: 'der', type: 'spki' }).subarray(-32).toString('hex');
const config = { orgId: 'institute', publicKey: publicHex };
const device = 'ab'.repeat(32);
const payload = { org: 'institute', member: 'member-42', device, issued: 1000, expires: 2000 };
function token(p = payload) {
  const bytes = encodeEnrollmentPayload(p);
  return formatEnrollmentToken(bytes, sign(null, bytes, privateKey));
}
test('valid signed enrollment is bound to the institute and device', () => {
  assert.equal(validOrganizationConfig('institute', publicHex), true);
  assert.deepEqual(verifyEnrollment(token(), config, device, 1500), { ok: true, member: 'member-42', expires: 2000 });
  assert.equal(verifyEnrollment(token(), { ...config, orgId: 'other' }, device, 1500).reason, 'mismatch');
  assert.equal(verifyEnrollment(token(), config, 'cd'.repeat(32), 1500).reason, 'mismatch');
});
test('rejects tampering, another issuer, invalid keys and malformed codes', () => {
  const original = token();
  const changed = original.slice(0, -1) + (original.endsWith('0') ? '1' : '0');
  const other = generateKeyPairSync('ed25519').publicKey.export({ format: 'der', type: 'spki' }).subarray(-32).toString('hex');
  assert.equal(verifyEnrollment(changed, config, device, 1500).reason, 'invalid');
  assert.equal(verifyEnrollment(original, { ...config, publicKey: other }, device, 1500).reason, 'invalid');
  assert.equal(validOrganizationConfig('institute', '00'.repeat(32)), false);
  assert.equal(verifyEnrollment('bad', config, device, 1500).reason, 'invalid');
});
test('expiry, clock rollback and excessive lifetime fail closed', () => {
  assert.equal(verifyEnrollment(token(), config, device, 2000).reason, 'expired');
  assert.equal(verifyEnrollment(token(), config, device, 1500, 1900).reason, 'clock');
  assert.equal(verifyEnrollment(token(), config, device, 500).reason, 'clock');
  assert.throws(() => encodeEnrollmentPayload({ ...payload, expires: 1000 + 366 * 86400 }));
  assert.throws(() => encodeEnrollmentPayload({ ...payload, member: 'name with spaces' }));
});

test('issuer CLI signs with encrypted PKCS#8 and rejects missing passphrases', async () => {
  const { mkdtempSync, writeFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { spawnSync } = await import('node:child_process');
  const dir = mkdtempSync(join(tmpdir(), 'afterword-issuer-test-'));
  try {
    const path = join(dir, 'issuer.pem');
    const passphrase = 'temporary-test-passphrase';
    writeFileSync(path, privateKey.export({ format: 'pem', type: 'pkcs8', cipher: 'aes-256-cbc', passphrase }), { mode: 0o600 });
    const args = ['tools/issue-enrollment.mjs', '--key', path, '--org', 'institute', '--member', 'member-42', '--device', device, '--days', '1'];
    const issued = spawnSync(process.execPath, args, { encoding: 'utf8', env: { ...process.env, AFTERWORD_ISSUER_PASSPHRASE: passphrase } });
    assert.equal(issued.status, 0, issued.stderr);
    assert.equal(verifyEnrollment(issued.stdout.trim(), config, device, Math.floor(Date.now() / 1000)).ok, true);
    const denied = spawnSync(process.execPath, args, { encoding: 'utf8', env: { ...process.env, AFTERWORD_ISSUER_PASSPHRASE: '' } });
    assert.notEqual(denied.status, 0);
    assert.equal(denied.stdout, '');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

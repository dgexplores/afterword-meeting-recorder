import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import test from 'node:test';
import { encodeEnrollmentPayload, formatEnrollmentToken } from './enrollment.mjs';
import { databaseKeyStoreKey } from './localKeyNames.mjs';
import { checkEnrollmentAccess, enrollmentKeys as keys } from './enrollmentAccess.mjs';

const pair = generateKeyPairSync('ed25519');
const config = { orgId: 'institute', publicKey: pair.publicKey.export({ format: 'der', type: 'spki' }).subarray(-32).toString('hex') };
const device = 'ab'.repeat(32);
function code(member = 'member-1', expires = 3000) {
  const payload = encodeEnrollmentPayload({ org: 'institute', member, device, issued: 1000, expires });
  return formatEnrollmentToken(payload, sign(null, payload, pair.privateKey));
}
function fixture(initial = {}) {
  const data = new Map(Object.entries(initial));
  let fail;
  const store = {
    get(key) { if (fail === 'get:' + key) throw Error('unavailable'); return data.get(key) ?? null; },
    set(key, value) { if (fail === 'set:' + key) throw Error('unavailable'); data.set(key, value); },
  };
  return { data, store, failAt(value) { fail = value; },
    check(extra = {}) { return checkEnrollmentAccess({ config, store, createDeviceId: () => device, nowSeconds: 1500, ...extra }); } };
}
test('initial enrollment persists the installation, member, token and clock; later access reuses them', () => {
  const f = fixture();
  assert.equal(f.check().kind, 'locked');
  assert.equal(f.data.get(keys.device), device);
  assert.equal(f.check({ candidate: code() }).kind, 'allowed');
  assert.equal(f.data.get(keys.member), 'member-1');
  assert.equal(f.data.get(keys.seen), '1500');
  f.data.set(databaseKeyStoreKey, 'existing-library-key');
  assert.equal(f.check({ createDeviceId: () => { throw Error('must not regenerate'); } }).member, 'member-1');
});
test('invalid or other-member renewal cannot replace a valid assignment, even after expiry', () => {
  const f = fixture();
  f.check({ candidate: code() });
  const saved = f.data.get(keys.token);
  assert.equal(f.check({ candidate: 'invalid' }).kind, 'locked');
  assert.equal(f.check({ candidate: code('member-2'), expectedMember: 'member-1' }).kind, 'locked');
  assert.equal(f.check({ nowSeconds: 3000 }).kind, 'locked');
  assert.equal(f.check({ candidate: code('member-2', 4000), nowSeconds: 3000 }).kind, 'locked');
  assert.equal(f.data.get(keys.token), saved);
  assert.equal(f.check({ candidate: code('member-1', 4000), nowSeconds: 3000 }).kind, 'allowed');
});
test('storage read and write failures never grant access', () => {
  for (const failure of ['get:' + keys.device, 'set:' + keys.device, 'get:' + keys.member,
    'get:' + databaseKeyStoreKey, 'set:' + keys.member, 'set:' + keys.token, 'set:' + keys.seen]) {
    const f = fixture(failure === 'get:' + keys.member ? { [keys.device]: device } : {});
    f.failAt(failure);
    assert.equal(f.check({ candidate: code() }).kind, 'locked', failure);
  }
});
test('corrupt or missing installation state and clock rollback fail closed', () => {
  for (const initial of [
    { [keys.device]: 'corrupt' }, { [keys.member]: 'member-1' },
    { [databaseKeyStoreKey]: 'existing-library-key' },
    { [keys.device]: device, [databaseKeyStoreKey]: 'existing-library-key' },
    { [keys.device]: device, [keys.token]: code() },
    { [keys.device]: device, [keys.seen]: '' }, { [keys.device]: device, [keys.seen]: '1e3' },
    { [keys.device]: device, [keys.seen]: '2000' },
  ]) {
    const f = fixture(initial);
    assert.equal(f.check({ candidate: code() }).kind, 'locked');
  }
  assert.equal(fixture().check({ createDeviceId: () => 'bad', candidate: code() }).kind, 'locked');
});

import { ed25519 } from '@noble/curves/ed25519';

// The signed payload is ASCII JSON. Restrict identifiers so encoding is identical
// in Node and React Native without relying on platform text codecs.
const identifier = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const hex32 = /^[0-9a-f]{64}$/;
const maxLifetime = 365 * 86400;
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
function bytes(value) {
  return Uint8Array.from(value.match(/../g) ?? [], pair => parseInt(pair, 16));
}
function ascii(value) {
  return Uint8Array.from(value, character => character.charCodeAt(0));
}

export function validOrganizationConfig(orgId, publicKey) {
  if (typeof orgId !== 'string' || !identifier.test(orgId) ||
      typeof publicKey !== 'string' || !hex32.test(publicKey)) return false;
  try {
    const point = ed25519.Point.fromBytes(bytes(publicKey), false);
    return !point.isSmallOrder() && point.isTorsionFree();
  } catch { return false; }
}

export function encodeEnrollmentPayload(payload) {
  if (!validPayload(payload)) throw new Error('Invalid enrollment payload.');
  return ascii(JSON.stringify({
    org: payload.org, member: payload.member, device: payload.device,
    issued: payload.issued, expires: payload.expires,
  }));
}

function validPayload(p) {
  return p && typeof p === 'object' && identifier.test(p.org) && identifier.test(p.member) &&
    typeof p.org === 'string' && typeof p.member === 'string' &&
    typeof p.device === 'string' && hex32.test(p.device) &&
    Number.isSafeInteger(p.issued) && p.issued > 0 &&
    Number.isSafeInteger(p.expires) && p.expires > p.issued && p.expires - p.issued <= maxLifetime;
}

export function formatEnrollmentToken(payloadBytes, signature) {
  if (signature.length !== 64) throw new Error('Invalid signature length.');
  return 'v1.' + hex(payloadBytes) + '.' + hex(signature);
}

export function verifyEnrollment(token, config, device, nowSeconds, lastSeenSeconds = 0) {
  if (!validOrganizationConfig(config?.orgId, config?.publicKey) || !hex32.test(device ?? '')) return { ok: false, reason: 'configuration' };
  if (!Number.isSafeInteger(nowSeconds) || nowSeconds <= 0 || !Number.isSafeInteger(lastSeenSeconds) ||
      nowSeconds + 300 < lastSeenSeconds) return { ok: false, reason: 'clock' };
  if (typeof token !== 'string' || token.length > 1200) return { ok: false, reason: 'invalid' };
  const match = /^v1\.([0-9a-f]{2,800})\.([0-9a-f]{128})$/.exec(token);
  if (!match || match[1].length % 2) return { ok: false, reason: 'invalid' };
  try {
    const message = bytes(match[1]);
    if (!ed25519.verify(bytes(match[2]), message, bytes(config.publicKey), { zip215: false })) return { ok: false, reason: 'invalid' };
    const payload = JSON.parse(String.fromCharCode(...message));
    if (!validPayload(payload) || hex(encodeEnrollmentPayload(payload)) !== match[1]) return { ok: false, reason: 'invalid' };
    if (payload.org !== config.orgId || payload.device !== device) return { ok: false, reason: 'mismatch' };
    if (payload.issued > nowSeconds + 300) return { ok: false, reason: 'clock' };
    if (payload.expires <= Math.max(nowSeconds, lastSeenSeconds)) return { ok: false, reason: 'expired' };
    return { ok: true, member: payload.member, expires: payload.expires };
  } catch {
    return { ok: false, reason: 'invalid' };
  }
}

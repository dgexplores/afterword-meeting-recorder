import { databaseKeyStoreKey } from './localKeyNames.mjs';
import { validOrganizationConfig, verifyEnrollment } from './enrollment.mjs';

export const enrollmentKeys = Object.freeze({
  device: 'afterword.enrollment.device.v1',
  token: 'afterword.enrollment.token.v1',
  member: 'afterword.enrollment.member.v1',
  seen: 'afterword.enrollment.last-seen.v1',
});
const devicePattern = /^[0-9a-f]{64}$/;
const storageFailure = {
  kind: 'locked',
  message: 'Secure device storage is unavailable or inconsistent. Contact your institute administrator.',
};

/**
 * The store must be synchronous and device-local. Never return access after a
 * failed write, and never replace a member assignment with a different member.
 * The caller supplies the clock and random ID generator so these paths can be
 * tested without a phone.
 */
export function checkEnrollmentAccess({ config, store, createDeviceId, nowSeconds, candidate, expectedMember }) {
  if (!validOrganizationConfig(config?.orgId, config?.publicKey)) {
    return { kind: 'locked', message: 'This build has no valid institute access configuration. Contact your release administrator.' };
  }
  try {
    let device = store.get(enrollmentKeys.device);
    const savedToken = store.get(enrollmentKeys.token);
    const assigned = store.get(enrollmentKeys.member);
    const libraryExists = store.get(databaseKeyStoreKey) !== null;
    if (assigned === null && (savedToken !== null || libraryExists)) return storageFailure;
    if (device === null) {
      // A missing ID alongside an existing assignment must not silently create
      // a different installation and strand the previous member's library.
      if (savedToken !== null || assigned !== null || libraryExists ||
          store.get(enrollmentKeys.seen) !== null) return storageFailure;
      device = createDeviceId();
      if (!devicePattern.test(device)) return storageFailure;
      store.set(enrollmentKeys.device, device);
    } else if (!devicePattern.test(device)) return storageFailure;

    const saved = candidate ?? savedToken ?? undefined;
    const rawSeen = store.get(enrollmentKeys.seen);
    if (rawSeen !== null && !/^[1-9]\d*$/.test(rawSeen)) return storageFailure;
    const seen = rawSeen === null ? 0 : Number(rawSeen);
    const result = verifyEnrollment(saved, config, device, nowSeconds, seen);
    if (!result.ok) {
      const messages = {
        configuration: 'This build is missing institute access configuration.',
        clock: 'The device clock needs attention. Check automatic date and time with IT.',
        invalid: saved ? 'The enrollment code is invalid. Request a new code from your institute.' : 'Request an enrollment code from your institute administrator.',
        mismatch: 'This code belongs to a different institute or device.',
        expired: 'Your enrollment expired. Request a new code from your institute.',
      };
      return { kind: 'locked', message: messages[result.reason], device };
    }
    if ((expectedMember !== undefined && result.member !== expectedMember) ||
        (assigned !== null && result.member !== assigned)) {
      return { kind: 'locked', message: 'Renewal must be for the same institute member. Ask IT to reassign or wipe the device.', device };
    }
    if (assigned === null) store.set(enrollmentKeys.member, result.member);
    if (candidate !== undefined) store.set(enrollmentKeys.token, candidate);
    if (nowSeconds > seen + 60) store.set(enrollmentKeys.seen, String(nowSeconds));
    return { kind: 'allowed', member: result.member, expires: result.expires };
  } catch {
    return storageFailure;
  }
}

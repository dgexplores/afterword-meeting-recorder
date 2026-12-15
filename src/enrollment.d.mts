export type EnrollmentConfig = { orgId: string; publicKey: string };
export type EnrollmentPayload = { org: string; member: string; device: string; issued: number; expires: number };
export type EnrollmentResult = { ok: true; member: string; expires: number } |
  { ok: false; reason: 'configuration' | 'clock' | 'invalid' | 'mismatch' | 'expired' };
export function validOrganizationConfig(orgId: string, publicKey: string): boolean;
export function encodeEnrollmentPayload(payload: EnrollmentPayload): Uint8Array;
export function formatEnrollmentToken(payloadBytes: Uint8Array, signature: Uint8Array): string;
export function verifyEnrollment(token: string | undefined, config: EnrollmentConfig, device: string,
  nowSeconds: number, lastSeenSeconds?: number): EnrollmentResult;

import type { EnrollmentConfig } from './enrollment.mjs';
export const enrollmentKeys: Readonly<{ device: string; token: string; member: string; seen: string }>;
export type EnrollmentAccess = { kind: 'allowed'; member: string; expires: number } |
  { kind: 'locked'; message: string; device?: string };
export function checkEnrollmentAccess(input: {
  config: EnrollmentConfig;
  store: { get(key: string): string | null; set(key: string, value: string): void };
  createDeviceId: () => string;
  nowSeconds: number;
  candidate?: string;
  expectedMember?: string;
}): EnrollmentAccess;

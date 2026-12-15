import type { Meeting } from './model';
export const maxRetentionDays: number;
export function parseRetentionDays(value: string): number | undefined;
export function retentionReviewQueue(meetings: Meeting[], days: number | undefined, now?: number): Meeting[];

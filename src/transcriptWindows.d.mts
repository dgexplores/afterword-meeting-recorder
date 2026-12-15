export function unalignedWindows(windows: Array<{
  start: number; end: number; text: string; aligned: boolean;
}>): Array<{ index: number; start: number; end: number; text: string }>;

/** Preserve recognized text when a decoder cannot provide usable word alignment. */
export function unalignedWindows(windows) {
  return windows.flatMap((window, index) => {
    const text = typeof window.text === 'string' ? window.text.trim() : '';
    if (window.aligned || !text || !Number.isFinite(window.start) || !Number.isFinite(window.end) ||
        window.end <= window.start) return [];
    return [{ index, start: Math.max(0, window.start), end: window.end, text }];
  });
}

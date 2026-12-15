/** Select the supported Hindi engine without silently degrading to Whisper Base. */
export function selectHindiEngine(platform, androidSupported) {
  if (platform === 'ios') return 'moonshine';
  if (platform === 'android' && androidSupported) return 'cactus';
  throw new Error('Hindi processing is unavailable on this device. Your recording is still saved. Use a supported Android device for Hindi, or choose English only for an English recording.');
}

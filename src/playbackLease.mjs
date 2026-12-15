/** Own a temporary playback file until the caller closes the player. */
export function preparePlaybackLease({ prepare, onReady, onError, onSettled, pause }) {
  let active = true;
  let release;
  const safeRelease = callback => {
    try { callback?.(); } catch { /* Startup cleanup retries abandoned cache files. */ }
  };
  void Promise.resolve().then(prepare).then(lease => {
    if (!active) {
      safeRelease(lease.release);
      return;
    }
    release = lease.release;
    onReady(lease.file.uri);
  }).catch(error => {
    if (active) onError(error);
  }).finally(() => {
    if (active) onSettled();
  });
  return () => {
    if (!active) return;
    active = false;
    try { pause(); } catch { /* The native player may already be released. */ }
    safeRelease(release);
  };
}

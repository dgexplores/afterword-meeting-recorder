export function preparePlaybackLease(options: {
  prepare: () => Promise<{ file: { uri: string }; release: () => void }>;
  onReady: (uri: string) => void;
  onError: (error: unknown) => void;
  onSettled: () => void;
  pause: () => void;
}): () => void;

// Only names created by Afterword's temporary audio and export flows belong here.
const patterns = [
  /^afterword-[a-z0-9-]+-(?:16k|language-sample)\.wav$/i,
  /^afterword-decrypted-[a-z0-9-]+\.m4a$/i,
  /^afterword-encrypt-recovery-[a-z0-9-]+\.m4a$/i,
  /^Afterword-[a-z0-9_-]+-(?:brief|actions|transcript|handoff)\.txt$/i,
  /^afterword-offline-smoke-result\.txt$/i,
];

export function isTemporaryArtifact(name) {
  return patterns.some(pattern => pattern.test(name));
}

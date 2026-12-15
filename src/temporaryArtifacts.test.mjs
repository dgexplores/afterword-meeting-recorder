import assert from 'node:assert/strict';
import test from 'node:test';
import { isTemporaryArtifact } from './temporaryArtifacts.mjs';

test('startup cleanup recognizes all temporary speech and export files', () => {
  for (const name of [
    'afterword-123abc-16k.wav',
    'afterword-123abc-language-sample.wav',
    'afterword-decrypted-process-123abc-123.m4a',
    'afterword-decrypted-123abc-123.m4a',
    'afterword-encrypt-recovery-123.m4a',
    'Afterword-123abc-brief.txt',
    'Afterword-123abc-actions.txt',
    'Afterword-123abc-transcript.txt',
    'Afterword-123abc-handoff.txt',
    'afterword-offline-smoke-result.txt',
  ]) assert.equal(isTemporaryArtifact(name), true, name);
});

test('startup cleanup leaves persistent and unrelated files alone', () => {
  for (const name of [
    'meeting-123abc.m4a', 'meeting-123abc.m4a.enc', 'afterword-secure.db',
    'afterword-123abc-language-sample.wav.backup', 'notes.txt', 'other-123abc-16k.wav',
  ]) assert.equal(isTemporaryArtifact(name), false, name);
});

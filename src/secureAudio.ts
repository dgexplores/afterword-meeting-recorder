import { AESSealedData, AESEncryptionKey, aesDecryptAsync, aesEncryptAsync, getRandomBytes } from 'expo-crypto';
import { File, FileMode, Paths } from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';

const keyStoreName = 'afterword.audio.encryption-key.v1';
const headerLength = 16;
const chunkLength = 256 * 1024;
const nonceLength = 12;
const tagLength = 16;
const blockOverhead = nonceLength + tagLength;
const magic = new Uint8Array([0x41, 0x46, 0x57, 0x41]); // AFWA
const version = 1;

function headerFor(plaintextSize: number) {
  if (!Number.isSafeInteger(plaintextSize) || plaintextSize <= 0 || plaintextSize > 0xffff_ffff) {
    throw new Error('This recording is too large to encrypt safely. Keep the original recording and contact support.');
  }
  const header = new Uint8Array(headerLength);
  header.set(magic, 0);
  header[4] = version;
  const view = new DataView(header.buffer);
  view.setUint32(8, plaintextSize, true);
  view.setUint32(12, chunkLength, true);
  return header;
}

function associatedData(header: Uint8Array, index: number) {
  const aad = new Uint8Array(headerLength + 4);
  aad.set(header);
  new DataView(aad.buffer).setUint32(headerLength, index, true);
  return aad;
}

function keyForAudio(encryptedDataExists: boolean) {
  let encoded = SecureStore.getItem(keyStoreName, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
  if (!encoded) {
    if (encryptedDataExists) {
      throw new Error('The key for an encrypted recording is unavailable. The recording was not changed.');
    }
    encoded = Array.from(getRandomBytes(32), byte => byte.toString(16).padStart(2, '0')).join('');
    SecureStore.setItem(keyStoreName, encoded, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  }
  return AESEncryptionKey.import(encoded, 'hex');
}

function readHeader(file: File) {
  if (!file.exists || !file.size || file.size < headerLength) {
    throw new Error(`The encrypted recording${file.name ? ` ${file.name}` : ''} is incomplete (${file.exists ? file.size ?? 'unknown' : 'missing'} bytes). The original recording, if present, was not removed.`);
  }
  const handle = file.open(FileMode.ReadOnly);
  try {
    const header = handle.readBytesSync(headerLength);
    if (header.length !== headerLength || !magic.every((byte, index) => header[index] === byte) || header[4] !== version) {
      throw new Error('The encrypted recording format is not recognized. The recording was not changed.');
    }
    const view = new DataView(header.buffer, header.byteOffset, header.byteLength);
    const plaintextSize = view.getUint32(8, true);
    const storedChunkLength = view.getUint32(12, true);
    if (!plaintextSize || storedChunkLength !== chunkLength) {
      throw new Error('The encrypted recording header is invalid. The recording was not changed.');
    }
    const blockCount = Math.ceil(plaintextSize / chunkLength);
    const expectedSize = headerLength + plaintextSize + blockCount * blockOverhead;
    if (!Number.isSafeInteger(expectedSize) || file.size !== expectedSize) {
      throw new Error('The encrypted recording is incomplete or damaged. The recording was not changed.');
    }
    return { header, plaintextSize, blockCount };
  } finally {
    handle.close();
  }
}

export function isEncryptedAudio(file: File) {
  if (!file.exists || !file.size || file.size < headerLength) return false;
  const handle = file.open(FileMode.ReadOnly);
  try {
    const prefix = handle.readBytesSync(magic.length);
    return magic.every((byte, index) => prefix[index] === byte);
  } finally {
    handle.close();
  }
}

export async function assertEncryptedAudio(file: File) {
  readHeader(file);
  await keyForAudio(true);
}

function equalBytes(first: Uint8Array, second: Uint8Array) {
  return first.length === second.length && first.every((byte, index) => byte === second[index]);
}

async function assertSameFileContents(first: File, second: File) {
  if (!first.exists || !second.exists || first.size !== second.size) {
    throw new Error('The recording copies differ. Both files were kept for review.');
  }
  const left = first.open(FileMode.ReadOnly);
  let right: ReturnType<File['open']> | undefined;
  try {
    right = second.open(FileMode.ReadOnly);
    let remaining = first.size ?? 0;
    while (remaining > 0) {
      const length = Math.min(chunkLength, remaining);
      const a = await left.readBytes(length);
      const b = await right.readBytes(length);
      if (a.length !== length || !equalBytes(a, b)) {
        throw new Error('The recording copies differ. Both files were kept for review.');
      }
      remaining -= length;
    }
  } finally {
    left.close();
    right?.close();
  }
}

async function processBlocks(source: File, destination?: File, expectedPlaintext?: File) {
  const parsed = readHeader(source);
  const key = await keyForAudio(true);
  if (expectedPlaintext && (!expectedPlaintext.exists || expectedPlaintext.size !== parsed.plaintextSize)) {
    throw new Error('The recording copies differ. Both files were kept for review.');
  }
  const input = source.open(FileMode.ReadOnly);
  let output: ReturnType<File['open']> | undefined;
  let expected: ReturnType<File['open']> | undefined;
  try {
    input.offset = headerLength;
    expected = expectedPlaintext?.open(FileMode.ReadOnly);
    if (destination) {
      if (destination.exists) destination.delete();
      destination.create({ intermediates: true });
      output = destination.open(FileMode.WriteOnly);
    }
    for (let index = 0; index < parsed.blockCount; index += 1) {
      const plaintextLength = Math.min(chunkLength, parsed.plaintextSize - index * chunkLength);
      const storedLength = plaintextLength + blockOverhead;
      const block = await input.readBytes(storedLength);
      if (block.length !== storedLength) throw new Error('The encrypted recording ended before its authentication check completed.');
      const aad = associatedData(parsed.header, index);
      const sealed = AESSealedData.fromCombined(block, { ivLength: nonceLength, tagLength });
      const plaintext = await aesDecryptAsync(sealed, key, { additionalData: aad, output: 'bytes' }) as Uint8Array;
      if (plaintext.length !== plaintextLength) throw new Error('The encrypted recording failed its integrity check.');
      if (expected && !equalBytes(plaintext, await expected.readBytes(plaintextLength))) {
        throw new Error('The recording copies differ. Both files were kept for review.');
      }
      await output?.writeBytes(plaintext);
    }
    if (destination && output?.size !== parsed.plaintextSize) {
      throw new Error('The recording could not be fully restored from encrypted storage.');
    }
  } finally {
    input.close();
    output?.close();
    expected?.close();
  }
}

export async function encryptAudioFile(source: File, destination: File) {
  if (isEncryptedAudio(source)) {
    if (source.uri === destination.uri) {
      await processBlocks(source);
      return;
    }
    if (destination.exists) {
      await processBlocks(destination);
      await assertSameFileContents(source, destination);
      return;
    }
    const temporary = new File(Paths.cache, `afterword-encrypt-recovery-${Date.now()}.m4a`);
    try {
      await processBlocks(source, temporary);
      await encryptAudioFile(temporary, destination);
    } finally {
      if (temporary.exists) temporary.delete();
    }
    return;
  }
  if (destination.exists) {
    // A prior interrupted save may have completed the encrypted copy before its
    // database update. Authenticate and compare before removing the original.
    await processBlocks(destination, undefined, source.exists ? source : undefined);
    return;
  }
  if (!source.exists || !source.size) throw new Error('The original recording is missing or empty.');
  const header = headerFor(source.size);
  const partial = new File(destination.uri + '.partial');
  if (partial.exists) partial.delete();
  partial.create({ intermediates: true });
  const input = source.open(FileMode.ReadOnly);
  const output = partial.open(FileMode.WriteOnly);
  try {
    await output.writeBytes(header);
    const key = await keyForAudio(false);
    const blockCount = Math.ceil(source.size / chunkLength);
    for (let index = 0; index < blockCount; index += 1) {
      const plaintextLength = Math.min(chunkLength, source.size - index * chunkLength);
      const plaintext = await input.readBytes(plaintextLength);
      if (plaintext.length !== plaintextLength) throw new Error('The original recording could not be read completely.');
      const sealed = await aesEncryptAsync(plaintext, await key, { additionalData: associatedData(header, index) });
      await output.writeBytes(await sealed.combined());
    }
  } catch (error) {
    output.close();
    input.close();
    if (partial.exists) partial.delete();
    throw error;
  }
  const expectedSize = headerLength + source.size + Math.ceil(source.size / chunkLength) * blockOverhead;
  const writtenSize = output.size;
  output.close();
  input.close();
  if (!partial.exists || writtenSize !== expectedSize) {
    if (partial.exists) partial.delete();
    throw new Error('The encrypted recording could not be verified. The original recording was kept.');
  }
  await processBlocks(partial);
  await partial.move(destination);
}

export async function decryptAudioToCache(source: File, cacheName: string) {
  if (!source.exists || !source.size) throw new Error('The saved recording could not be found.');
  if (!isEncryptedAudio(source)) return { file: source, release: () => {} };
  const destination = new File(Paths.cache, cacheName);
  try {
    await processBlocks(source, destination);
    return {
      file: destination,
      release: () => { if (destination.exists) destination.delete(); },
    };
  } catch (error) {
    if (destination.exists) destination.delete();
    throw error;
  }
}

export function removeDecryptedAudioCache(meetingId: string) {
  const prefixes = [
    `afterword-decrypted-${meetingId}-`,
    `afterword-decrypted-process-${meetingId}-`,
    `afterword-decrypted-upload-${meetingId}-`,
  ];
  try {
    for (const entry of Paths.cache.list()) {
      if (prefixes.some(prefix => entry.name.startsWith(prefix)) && entry.name.endsWith('.m4a')) {
        const file = new File(Paths.cache, entry.name);
        if (file.exists) file.delete();
      }
    }
  } catch { /* Cache cleanup is best effort; OS cache eviction remains available. */ }
}

import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

const files = new Map();
const secrets = new Map();
export const FileMode = { ReadOnly: 'r', WriteOnly: 'w' };
export const Paths = { cache: 'memory:/cache' };
export const WHEN_UNLOCKED_THIS_DEVICE_ONLY = 'device';
export function reset() { files.clear(); secrets.clear(); }
export function putFile(uri, bytes) { files.set(uri, Buffer.from(bytes)); }
export function getFile(uri) { return files.get(uri); }
export function getItem(key) { return secrets.get(key) ?? null; }
export function setItem(key, value) { secrets.set(key, value); }
export function getRandomBytes(length) { return randomBytes(length); }
export const AESEncryptionKey = { async import(value) { return Buffer.from(value, 'hex'); } };
export const AESSealedData = { fromCombined(bytes) { return Buffer.from(bytes); } };
export async function aesEncryptAsync(bytes, key, { additionalData }) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(additionalData);
  const ciphertext = Buffer.concat([cipher.update(bytes), cipher.final()]);
  return { async combined() { return Buffer.concat([iv, ciphertext, cipher.getAuthTag()]); } };
}
export async function aesDecryptAsync(bytes, key, { additionalData }) {
  const input = Buffer.from(bytes);
  const decipher = createDecipheriv('aes-256-gcm', key, input.subarray(0, 12));
  decipher.setAAD(additionalData);
  decipher.setAuthTag(input.subarray(-16));
  return Buffer.concat([decipher.update(input.subarray(12, -16)), decipher.final()]);
}

class Handle {
  offset = 0;
  constructor(uri) { this.uri = uri; }
  get size() { return files.get(this.uri)?.length ?? 0; }
  readBytesSync(length) {
    const bytes = files.get(this.uri)?.subarray(this.offset, this.offset + length) ?? Buffer.alloc(0);
    this.offset += bytes.length;
    return Uint8Array.from(bytes);
  }
  async readBytes(length) { return this.readBytesSync(length); }
  async writeBytes(bytes) {
    const previous = files.get(this.uri) ?? Buffer.alloc(0);
    const result = Buffer.alloc(Math.max(previous.length, this.offset + bytes.length));
    previous.copy(result);
    Buffer.from(bytes).copy(result, this.offset);
    this.offset += bytes.length;
    files.set(this.uri, result);
  }
  close() {}
}

export class File {
  constructor(uri) { this.uri = uri; }
  get exists() { return files.has(this.uri); }
  get size() { return files.get(this.uri)?.length; }
  open() { if (!this.exists) throw new Error('Missing file'); return new Handle(this.uri); }
  create() { files.set(this.uri, Buffer.alloc(0)); }
  delete() { files.delete(this.uri); }
  async move(destination) {
    if (destination.exists) throw new Error('Destination exists');
    files.set(destination.uri, files.get(this.uri));
    files.delete(this.uri);
  }
}

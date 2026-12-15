#!/usr/bin/env node
import { createPrivateKey, createPublicKey, sign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { encodeEnrollmentPayload, formatEnrollmentToken } from '../src/enrollment.mjs';

const { values } = parseArgs({ options: {
  key: { type: 'string' }, org: { type: 'string' }, member: { type: 'string' },
  device: { type: 'string' }, days: { type: 'string' }, 'public-key': { type: 'boolean' },
} });
try {
  if (!values.key) throw new Error('Provide --key with the path to the institute Ed25519 private PEM.');
  const pem = readFileSync(values.key);
  if (!pem.toString('ascii', 0, 40).startsWith('-----BEGIN ENCRYPTED PRIVATE KEY-----') ||
      !process.env.AFTERWORD_ISSUER_PASSPHRASE) throw new Error('An encrypted PKCS#8 key and passphrase are required.');
  const key = createPrivateKey({ key: pem, passphrase: process.env.AFTERWORD_ISSUER_PASSPHRASE });
  if (key.asymmetricKeyType !== 'ed25519') throw new Error('The issuer key must be Ed25519.');
  if (values['public-key']) {
    process.stdout.write(createPublicKey(key).export({ format: 'der', type: 'spki' }).subarray(-32).toString('hex') + '\n');
  } else {
    if (!/^[1-9]\d*$/.test(values.days ?? '') || Number(values.days) > 365) throw new Error('Provide --days from 1 to 365.');
    const issued = Math.floor(Date.now() / 1000);
    const payload = encodeEnrollmentPayload({
      org: values.org, member: values.member, device: values.device,
      issued, expires: issued + Number(values.days) * 86400,
    });
    process.stdout.write(formatEnrollmentToken(payload, sign(null, payload, key)) + '\n');
  }
} catch (error) {
  process.stderr.write('Enrollment issuance failed. Check the key, passphrase and required arguments.\n');
  process.exitCode = 1;
}

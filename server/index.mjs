import { createServer } from 'node:http';
import { createServer as createSecureServer } from 'node:https';
import { timingSafeEqual } from 'node:crypto';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { summarize } from './summary.mjs';

const maxBytes = 24_000_000;
const processTimeout = 14 * 60_000;

function transcribe(audio, signal, language = 'auto') {
  return new Promise((resolve, reject) => {
    const python = process.env.PYTHON || fileURLToPath(new URL('../.venv/bin/python', import.meta.url));
    const child = spawn(python, [fileURLToPath(new URL('./local.py', import.meta.url)), language], {
      signal, stdio: ['pipe', 'pipe', 'ignore'],
    });
    const output = [];
    let bytes = 0;
    child.stdout.on('data', chunk => {
      bytes += chunk.length;
      if (bytes > 5_000_000) child.kill();
      else output.push(chunk);
    });
    child.stdin.on('error', reject);
    child.on('error', reject);
    child.on('close', code => {
      if (code !== 0) return reject(new Error('Local worker exited with status ' + code));
      try {
        resolve(JSON.parse(Buffer.concat(output).toString()));
      } catch (error) {
        reject(error);
      }
    });
    child.stdin.end(audio);
  });
}

function reply(res, status, body) {
  if (res.destroyed) return;
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

function requestHandler({ token, processor = transcribe }) {
  if (!token || token.length < 24) throw new Error('Set a PROCESSING_TOKEN of at least 24 characters.');
  const expected = Buffer.from('Bearer ' + token);
  let busy = false;
  return async (req, res) => {
    if (req.url === '/health' && req.method === 'GET') return reply(res, 200, { ok: true });
    if (req.url !== '/process' || req.method !== 'POST') return reply(res, 404, { error: 'Route not found.' });
    const authorization = Buffer.from(req.headers.authorization || '');
    if (authorization.length !== expected.length || !timingSafeEqual(authorization, expected)) {
      return reply(res, 401, { error: 'Check the processing access code.' });
    }
    if (busy) return reply(res, 429, { error: 'Processor is busy. Try again shortly.' });
    if (req.headers['content-type'] !== 'audio/mp4') return reply(res, 415, { error: 'Expected M4A audio.' });
    if (Number(req.headers['content-length']) > maxBytes) return reply(res, 413, { error: 'Audio exceeds the 24 MB processing limit.' });

    busy = true;
    const disconnect = new AbortController();
    res.on('close', () => disconnect.abort());
    try {
      const chunks = [];
      let length = 0;
      for await (const chunk of req.iterator({ destroyOnReturn: false })) {
        length += chunk.length;
        if (length > maxBytes) {
          res.setHeader('Connection', 'close');
          return reply(res, 413, { error: 'Audio exceeds the 24 MB processing limit.' });
        }
        chunks.push(chunk);
      }
      const audio = Buffer.concat(chunks);
      if (audio.length < 12 || audio.toString('ascii', 4, 8) !== 'ftyp') {
        return reply(res, 400, { error: 'The recording has no valid M4A audio.' });
      }
      const language = req.headers['x-afterword-language'] || 'auto';
      if (!['auto', 'en', 'hi'].includes(language)) return reply(res, 400, { error: 'Choose automatic Hindi/English, English, or Hindi transcription.' });
      const result = await processor(audio, AbortSignal.any([disconnect.signal, AbortSignal.timeout(processTimeout)]), language);
      if (result.error) return reply(res, 422, { error: result.error });
      reply(res, 200, { turns: result.turns, summary: summarize(result.turns) });
    } catch (error) {
      console.warn('Local processing failed:', error.code || error.name);
      reply(res, 502, { error: 'Processing failed. Check that the local models are installed, then try again.' });
    } finally {
      busy = false;
    }
  };
}

export function makeServer({ token, processor = transcribe }) {
  return createServer({ requestTimeout: 120_000 }, requestHandler({ token, processor }));
}

function isLoopback(host) {
  return host === 'localhost' || host === '127.0.0.1' || host === '::1';
}

export function makeDeploymentServer({ token, processor = transcribe, host = '127.0.0.1', certificate, privateKey }) {
  const handler = requestHandler({ token, processor });
  if (!!certificate !== !!privateKey) throw new Error('Set both TLS_CERT_FILE and TLS_KEY_FILE, or neither for loopback-only HTTP.');
  if (certificate && privateKey) {
    return createSecureServer({ key: privateKey, cert: certificate, minVersion: 'TLSv1.2', requestTimeout: 120_000 }, handler);
  }
  if (!isLoopback(host)) {
    throw new Error('Non-loopback binding requires TLS_CERT_FILE and TLS_KEY_FILE. The processor will not expose audio or its access token over plain HTTP.');
  }
  return createServer({ requestTimeout: 120_000 }, handler);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const host = process.env.HOST || '127.0.0.1';
  const port = Number(process.env.PORT || 8787);
  const certificate = process.env.TLS_CERT_FILE;
  const privateKey = process.env.TLS_KEY_FILE;
  if (!!certificate !== !!privateKey) throw new Error('Set both TLS_CERT_FILE and TLS_KEY_FILE, or neither for loopback-only HTTP.');
  const server = makeDeploymentServer({
    token: process.env.PROCESSING_TOKEN,
    host,
    certificate: certificate ? readFileSync(certificate) : undefined,
    privateKey: privateKey ? readFileSync(privateKey) : undefined,
  });
  server.listen(port, host, () => {
    console.log(`Afterword processor listening on ${isLoopback(host) ? 'http' : 'https'}://${host}:${port}`);
  });
}

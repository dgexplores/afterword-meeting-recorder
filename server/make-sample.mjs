import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const scratch = mkdtempSync(join(tmpdir(), 'afterword-demo-'));
try {
  for (const [name, duration] of [['sample', 86], ['sample-earlier', 30]]) {
    const { turns } = JSON.parse(readFileSync(join(root, 'src', name + '.json'), 'utf8'));
    const files = turns.map(turn => {
      const file = join(scratch, name + '-' + turn.id + '.wav');
      execFileSync('espeak-ng', ['-v', turn.speaker === '1' ? 'en-us+f3' : 'en-gb+m3',
        '-s', '157', '-w', file, turn.text]);
      return file;
    });
    const filters = turns.map((turn, index) =>
      '[' + index + ':a]aresample=24000,aformat=channel_layouts=mono,apad,atrim=duration=' +
      (turn.end - turn.start) + ',adelay=' + turn.start * 1000 + '[t' + index + ']');
    const sources = turns.map((_, index) => '[t' + index + ']').join('');
    filters.push(sources + 'amix=inputs=' + turns.length + ':normalize=0,apad,atrim=duration=' + duration);
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y',
      ...files.flatMap(file => ['-i', file]), '-filter_complex', filters.join(';'),
      '-c:a', 'aac', '-b:a', '48k', join(root, 'assets', name + '.m4a')]);
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}

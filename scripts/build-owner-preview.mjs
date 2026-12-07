import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const output = resolve(process.argv[2] ?? 'dist-preview');
const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const changes = execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim();
if (changes) throw new Error('Commit or preserve local changes before building a revision-stamped preview.');
execFileSync(process.execPath, ['scripts/build-photos.mjs'], { stdio: 'inherit' });
if (execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim()) {
  throw new Error('Photo generation modified the checkout. Resolve changes before stamping the preview.');
}
execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--base', './', '--outDir', output], { stdio: 'inherit' });
mkdirSync(output, { recursive: true });
writeFileSync(join(output, 'preview-version.json'), JSON.stringify({ commit }, null, 2) + '\n');

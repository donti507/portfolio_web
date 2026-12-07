import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [checkout] = process.argv.slice(2);
if (!checkout) throw new Error('Usage: node scripts/prepare-flywire-anatomy.mjs /path/to/connectometwin');
const revision = '2e6ddbfeedad17c5faa0ff6b3293badbf8152748';
const repository = resolve(checkout);
const head = execFileSync('git', ['-C', repository, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
if (head !== revision) throw new Error(`The source checkout must be at ${revision}.`);
const dataPath = join(repository, 'connectometwin', 'web', 'data');
const diff = execFileSync('git', ['-C', repository, 'status', '--porcelain', '--',
  'connectometwin/web/data', 'connectometwin/web/js/anatomy.mjs', 'connectometwin/web/js/view.mjs'], { encoding: 'utf8' });
if (diff.trim()) throw new Error('The source data or decoder has local changes.');
const { decodeSkeletonBundle } = await import(pathToFileURL(join(repository, 'connectometwin', 'web', 'js', 'anatomy.mjs')).href);
const source = dataPath + '/';
const dest = fileURLToPath(new URL('../public/research/flywire-783/', import.meta.url));
fs.mkdirSync(dest, { recursive: true });
const read = file => JSON.parse(fs.readFileSync(source + file));
const manifest = read('anatomy/manifest.json');
const families = ['EPG', 'EPGt', 'PEN_a', 'PEN_b', 'PEG', 'Delta7', 'ER'];
const variants = ['fafb', 'fafb_buhmann', 'fafb_unfiltered'];
const datasets = variants.map(file => read(file + '.json'));
const baseIds = manifest.neurons.map(neuron => neuron.id);
const primary = new Map(datasets[0].neurons.map(neuron => [neuron.id, neuron]));
const rootIndex = new Map(baseIds.map((id, idx) => [id, idx]));
const metadata = baseIds.map(id => {
  const { family, type } = primary.get(id);
  if (!families.includes(family)) throw new Error('Unmapped neuron family');
  return { id, family, type };
});
const levels = {};
let bounds;
for (const [label, level] of [['full', manifest], ['overview', manifest.levels.overview]]) {
  const data = fs.readFileSync(source + 'anatomy/' + level.bundle.file);
  const sum = createHash('sha256').update(data).digest('hex');
  if (data.length !== level.bundle.bytes || sum !== level.bundle.sha256) throw new Error('Bundle hash mismatch');
  const neurons = new Map(level.neurons.map(neuron => [neuron.id, neuron]));
  const rows = baseIds.map(id => {
    const { offset, bytes, vertices, edges } = neurons.get(id);
    return { id, offset, bytes, vertices, edges };
  });
  const skeletons = decodeSkeletonBundle(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), rows);
  const vertices = rows.reduce((sum, n) => sum + n.vertices, 0);
  const edges = rows.reduce((sum, n) => sum + n.edges, 0);
  if (vertices !== (label === 'full' ? 511698 : 131040) || edges !== level.display_edges || skeletons.size !== 433) throw new Error('Unexpected counts');
  if (label === 'full') {
    const lower = [Infinity, Infinity, Infinity], upper = [-Infinity, -Infinity, -Infinity];
    for (const { vertices } of skeletons.values()) {
      vertices.forEach((value, i) => {
        const axis = i % 3;
        lower[axis] = Math.min(value, lower[axis]); upper[axis] = Math.max(value, upper[axis]);
      });
    }
    bounds = { center: lower.map((value, index) => (value + upper[index]) / 2), size: lower.map((value, index) => upper[index] - value) };
  }
  levels[label] = { ...level.bundle, vertices, edges, records: rows.map(n => [n.offset, n.vertices, n.edges]) };
  fs.copyFileSync(source + 'anatomy/' + level.bundle.file, dest + level.bundle.file);
  console.log(label, skeletons.size, vertices, edges, data.length, sum);
}
const connections = datasets.map(dataset => {
  const idIndices = dataset.neurons.map(neuron => rootIndex.get(neuron.id));
  if (new Set(idIndices).size !== metadata.length || idIndices.includes(undefined)) throw new Error('Unmatched model root IDs');
  const { pre, post, w } = dataset.edges;
  const incoming = baseIds.map(() => []), outgoing = baseIds.map(() => []);
  pre.forEach((index, edge) => {
    const from = idIndices[index], to = idIndices[post[edge]];
    outgoing[from].push([to, w[edge]]);
    incoming[to].push([from, w[edge]]);
  });
  return { name: dataset.name, neurons: baseIds.map((_, idx) => ({
    incoming: incoming[idx].length,
    outgoing: outgoing[idx].length,
    strongestInputs: incoming[idx].sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 3),
    strongestOutputs: outgoing[idx].sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 3),
  })) };
});
fs.writeFileSync(dest + 'metadata.json', JSON.stringify({
  source: 'https://github.com/donti507/connectometwin/tree/2e6ddbfeedad17c5faa0ff6b3293badbf8152748/connectometwin/web/data',
  license: 'CC BY 4.0',
  record: 'https://doi.org/10.5281/zenodo.10877326',
  units: 'μm', bounds, families, neurons: metadata, levels,
}) + '\n');
fs.writeFileSync(dest + 'model-partners.json', JSON.stringify(connections) + '\n');
fs.copyFileSync(source + 'anatomy/LICENSE.md', dest + 'LICENSE.md');
console.log(bounds);

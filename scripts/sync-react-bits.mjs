// Copy React Bits components (https://github.com/DavidHDev/react-bits, MIT + Commons Clause, © David Haz)
// from a local clone into src/lib/react-bits and record their metadata in src/data/react-bits.json.
// Usage: node scripts/sync-react-bits.mjs <path-to-react-bits-clone> <ComponentName ...|all>
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { writeReactBitsCatalog } from './lib/react-bits-catalog.mjs';

const [clone, ...wanted] = process.argv.slice(2);
if (!clone || !wanted.length) throw new Error('usage: sync-react-bits.mjs <clone> <Name ...|all>');
const src = path.join(clone, 'src');
const OUT = 'src/lib/react-bits';
const DATA = 'src/data/react-bits.json';

const { componentMetadata } = await import(pathToFileURL(path.join(src, 'constants/Information.js')).href);
const { CATEGORIES } = await import(pathToFileURL(path.join(src, 'constants/Categories.js')).href);
const titles = new Map(CATEGORIES.flatMap(({ subcategories }) => subcategories.map(title => [title.replace(/[^A-Za-z0-9]/g, '').toLowerCase(), title])));
const commit = execFileSync('git', ['-C', clone, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();

// Read the usage example from constants/code/<Category>/<name>Code.js without Vite's ?raw loader.
async function usageOf(category, name) {
  const dir = path.join(src, 'constants/code', category);
  const file = (await fs.readdir(dir)).find(f => f.toLowerCase() === `${name.toLowerCase()}code.js`);
  if (!file) return '';
  const text = (await fs.readFile(path.join(dir, file), 'utf8'))
    .replace(/^[\s\S]*?export const \w+\s*=/, m => m.replace(/^import .*$/gm, '').replace(/export const \w+\s*=/, 'return '));
  const value = new Function('code', 'tailwind', 'tsCode', 'tsTailwind', 'css', 'tsCss', text)('', '', '', '', '', '');
  return value?.usage ?? '';
}

async function copyDir(from, to) {
  const files = [];
  await fs.mkdir(to, { recursive: true });
  for (const entry of await fs.readdir(from, { withFileTypes: true })) {
    const a = path.join(from, entry.name), b = path.join(to, entry.name);
    if (entry.isDirectory()) files.push(...(await copyDir(a, b)).map(f => `${entry.name}/${f}`));
    else { await fs.copyFile(a, b); files.push(entry.name); }
  }
  return files;
}

const data = JSON.parse(await fs.readFile(DATA, 'utf8').catch(() => '{"components":[]}'));
const existing = new Map(data.components.map(c => [c.name, c]));
const all = Object.values(componentMetadata);
const pick = wanted[0] === 'all' ? all : wanted.map(n => all.find(c => c.name === n) ?? (() => { throw new Error(`unknown component ${n}`); })());

for (const meta of pick) {
  const { name, category } = meta;
  const content = await copyDir(path.join(src, 'content', category, name), path.join(OUT, 'content', category, name));
  const ts = await copyDir(path.join(src, 'ts-default', category, name), path.join(OUT, 'ts', category, name)).catch(() => []);
  const deps = new Set();
  for (const file of content.filter(f => /\.[jt]sx?$/.test(f))) {
    const code = await fs.readFile(path.join(OUT, 'content', category, name, file), 'utf8');
    for (const [, a, b] of code.matchAll(/(?:^|\n)\s*(?:import|export)\s+(?:[^'";]*?\sfrom\s*)?['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]/g)) {
      const spec = a ?? b;
      if (spec.startsWith('.')) continue;
      const pkg = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];
      if (pkg !== 'react' && pkg !== 'react-dom') deps.add(pkg);
    }
  }
  const page = meta.docsUrl.split('/').pop();
  const prev = existing.get(name) ?? {};
  existing.set(name, {
    ...prev,
    name, category, page,
    slug: `react-bits-${page}`,
    title: titles.get(name.toLowerCase()) ?? name.replace(/([a-z])([A-Z])/g, '$1 $2'),
    description: meta.description,
    docsUrl: meta.docsUrl,
    sourceUrl: `https://github.com/DavidHDev/react-bits/tree/main/src/content/${category}/${name}`,
    files: content, tsFiles: ts,
    dependencies: [...deps].sort(),
    usage: await usageOf(category, name),
  });
  console.log(`${category}/${name}: ${content.length} files, deps ${[...deps].join(', ') || 'none'}`);
}

// Demo images and videos that ship in the React Bits repo's public folder (used by the previews only).
const assets = new Set(['/assets/video/masked-heading.mp4', '/assets/demo/laser-ui.svg', '/assets/demo/reflection-day.mp4', '/assets/demo/iconpattern.png',
  ...['day-landscape', 'day-portrait', 'day-sky', 'night-landscape', 'night-portrait', 'night-sky', 'person', 'poster'].map(n => `/assets/demo/${n}.webp`)]);
for (const c of existing.values()) for (const [, p] of (c.usage ?? '').matchAll(/['"](\/[^'"\s]+\.(?:png|jpe?g|svg|webp|gif|mp4|glb))['"]/g)) assets.add(p);
for (const p of assets) {
  const from = path.join(clone, 'public', p);
  try { await fs.access(from); } catch { continue; }
  await fs.mkdir(path.dirname(path.join(OUT, 'public', p)), { recursive: true });
  await fs.copyFile(from, path.join(OUT, 'public', p));
}
await fs.copyFile(path.join(clone, 'LICENSE.md'), path.join(OUT, 'LICENSE.md'));
const order = Object.keys(componentMetadata).map(key => key.split('/')[1]);
data.upstream = { repository: 'https://github.com/DavidHDev/react-bits', commit, author: 'David Haz', license: 'MIT + Commons Clause' };
data.components = [...existing.values()].sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
await fs.writeFile(DATA, JSON.stringify(data, null, 1) + '\n');
await writeReactBitsCatalog(process.cwd());
console.log(`${data.components.length} React Bits components recorded (upstream ${commit.slice(0, 7)}).`);

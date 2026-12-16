// Build preview pages and source packages for the React Bits components recorded in src/data/react-bits.json.
// React Bits: https://github.com/DavidHDev/react-bits · © David Haz · MIT + Commons Clause.
// The component sources are kept unmodified; previews bundle each one with its upstream usage example.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import postcss from 'postcss';
import tailwind from '@tailwindcss/postcss';
import { writeReactBitsCatalog } from './lib/react-bits-catalog.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFile(path.join(root, file), 'utf8');
const LIB = 'src/lib/react-bits';
const LICENSE_URL = 'https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md';

// Placeholder paths in upstream examples, mapped to React Bits' own demo media or this site's logo.
const ASSET_ALIASES = {
  '/photo.jpg': `${LIB}/public/assets/demo/day-portrait.webp`,
  '/hero.jpg': `${LIB}/public/assets/demo/day-sky.webp`,
  '/reel.mp4': `${LIB}/public/assets/video/masked-heading.mp4`,
  '/your-ui.png': `${LIB}/public/assets/demo/laser-ui.svg`,
  '/logo.svg': 'public/msd-mark.svg', './logo.svg': 'public/msd-mark.svg',
  './assets/sticker.png': 'public/icon-512.png',
};
const IMAGE_POOL = ['day-landscape', 'night-landscape', 'day-portrait', 'night-portrait', 'day-sky', 'night-sky', 'poster'].map(n => `${LIB}/public/assets/demo/${n}.webp`);
/** Replace local media paths with imports of real files so esbuild inlines them. */
async function inlineAssets(code) {
  const imports = [];
  const resolve = async p => {
    for (const file of [ASSET_ALIASES[p], p.startsWith('/') ? `${LIB}/public${p}` : null].filter(Boolean)) {
      try { await fs.access(path.join(root, file)); return path.join(root, file).replace(/\\/g, '/'); } catch {}
    }
    // Placeholder media that does not exist anywhere: fall back to React Bits' demo pool or this site's logo.
    const demo = n => `${LIB}/public/assets/demo/${n}`;
    const fallback = /\.svg$/.test(p) ? 'public/msd-mark.svg'
      : /\.mp4$/.test(p) ? demo('reflection-day.mp4')
      : /pattern/i.test(p) ? demo('iconpattern.png')
      : /portrait|avatar|person|profile/i.test(p) ? demo('person.webp')
      : IMAGE_POOL[[...p].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % IMAGE_POOL.length];
    return path.join(root, fallback).replace(/\\/g, '/');
  };
  let out = code;
  for (const [literal, quote, p] of [...new Set(code.match(/(['"])(?:\.\/|\/)[^'"\s]+\.(?:png|jpe?g|svg|webp|gif|mp4)\1/g) ?? [])].map(l => [l, l[0], l.slice(1, -1)])) {
    const file = await resolve(p);
    if (!file) continue;
    const id = `__asset${imports.length}`;
    imports.push(`import ${id} from ${JSON.stringify(file)};`);
    out = out.replace(new RegExp(`(import\\s+\\w+\\s+from\\s*)${literal.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}`, 'g'), `$1${JSON.stringify(file)}`)
      .replaceAll(`=${literal}`, `={${id}}`).replaceAll(literal, id);
  }
  return imports.join('\n') + '\n' + out;
}

/** Turn an upstream usage snippet (or a local demo override) into a module that renders it. */
export function usageModule(component, usage) {
  const target = JSON.stringify(`./content/${component.category}/${component.name}/${component.name}.jsx`);
  const fullHeight = text => text.replace(/height:\s*(?:['"]\d+px['"]|\d+)(?=\s*[,}])/g, "height: '100%'");
  const lines = usage.replace(/\r\n/g, '\n').split('\n');
  let imports = lines.filter(line => /^import\s/.test(line)).join('\n').replace(new RegExp(`(['"])\\./${component.name}\\1`, 'g'), target);
  if (!new RegExp(`import\\s+${component.name}\\b`).test(imports)) imports += `\nimport ${component.name} from ${target};`;
  const start = lines.findIndex(line => /^</.test(line));
  if (start < 0) {
    // The example defines its own component: render the last one it declares.
    const rest = lines.filter(line => !/^import\s/.test(line)).join('\n').replace(/^export default /m, '');
    const names = [...rest.matchAll(/^(?:const|function)\s+([A-Z]\w*)/gm)].map(m => m[1]);
    if (!names.length) throw new Error(`${component.name}: usage has no JSX or component`);
    return `${imports}\n${fullHeight(rest)}\nexport default ${names.at(-1)};\n`;
  }
  // Imports stay at module level; other statements (hooks, handlers, data) run inside the demo component,
  // including ones the example interleaves between JSX blocks. Line comments between blocks become JSX comments.
  const tail = lines.slice(start).filter(line => !/^import\s/.test(line));
  const statement = line => /^(?:const|let|var)\s/.test(line);
  const body = [...lines.slice(0, start).filter(line => !/^import\s/.test(line)), ...tail.filter(statement)].join('\n');
  // Backgrounds are shown full bleed inside the preview frame.
  const jsx = fullHeight(tail.filter(line => !statement(line)).map(line => /^\/\/\s?/.test(line) ? `{/* ${line.replace(/^\/\/\s?/, '').replaceAll('*/', '* /')} */}` : line).join('\n'));
  const hooks = ['useRef', 'useState', 'useEffect', 'useMemo', 'useCallback'].filter(h => new RegExp(`\\b${h}\\(`).test(body + jsx) && !new RegExp(`\\b${h}\\b`).test(imports));
  if (hooks.length) imports += `\nimport { ${hooks.join(', ')} } from 'react';`;
  return `${imports}\nexport default function Demo() {\n${body}\n  return (<>\n${jsx}\n  </>);\n}\n`;
}

async function previewCss(slug, usage) {
  const cache = path.join(root, 'node_modules/.cache/react-bits');
  await fs.mkdir(cache, { recursive: true });
  const source = path.join(cache, `${slug}.jsx`);
  await fs.writeFile(source, usage);
  const input = `@import 'tailwindcss' source(none);\n@source ${JSON.stringify(source.replace(/\\/g, '/'))};\n`;
  return (await postcss([tailwind({ base: root, optimize: true })]).process(input, { from: path.join(cache, 'input.css') })).css;
}

export async function buildReactBits() {
  await writeReactBitsCatalog(root);
  const { components } = JSON.parse(await read('src/data/react-bits.json'));
  const license = await read(`${LIB}/LICENSE.md`);
  const font = (await fs.readFile(path.join(root, 'node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2'))).toString('base64');
  const stage = `@font-face{font-family:Geist;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900;font-display:swap}
html,body{margin:0;width:100%;height:100%;background:#060010;color:#fff;font-family:Geist,system-ui,sans-serif;overflow:hidden}
#root{width:100%;height:100%;overflow:auto;display:flex;box-sizing:border-box}
#root>*{margin:auto;max-width:100%}
.rb-TextAnimations #root{font-size:40px;line-height:1.2}
#root>div[style*="height"]{width:100%}`;
  const matrix = [];
  for (const component of components) {
    const { slug, name, category, title } = component;
    const override = await read(`${LIB}/demos/${name}.jsx`).catch(() => null);
    const demoSource = override ?? component.usage;
    const demo = usageModule(component, demoSource);
    const entry = `import { createRoot } from 'react-dom/client';\nimport Demo from './__demo__/${slug}.jsx';\ncreateRoot(document.getElementById('root')).render(<Demo />);\n`;
    const demoDir = path.join(root, LIB, '__demo__');
    await fs.mkdir(demoDir, { recursive: true });
    await fs.writeFile(path.join(demoDir, `${slug}.jsx`), await inlineAssets(demo.replaceAll('"./content/', '"../content/')));
    const result = await build({
      stdin: { contents: entry, loader: 'jsx', resolveDir: path.join(root, LIB) },
      bundle: true, write: false, minify: true, format: 'iife', platform: 'browser', target: 'es2020', jsx: 'automatic',
      outdir: path.join(root, 'node_modules/.cache/react-bits/out'), loader: { '.png': 'dataurl', '.jpg': 'dataurl', '.jpeg': 'dataurl', '.webp': 'dataurl', '.gif': 'dataurl', '.svg': 'dataurl', '.glb': 'dataurl', '.mp3': 'dataurl', '.mp4': 'dataurl' },
      define: { 'process.env.NODE_ENV': '"production"' }, legalComments: 'inline', logLevel: 'silent',
    });
    const js = result.outputFiles.find(f => f.path.endsWith('.js')).text;
    const css = result.outputFiles.find(f => f.path.endsWith('.css'))?.text ?? '';
    const utilities = await previewCss(slug, demoSource);
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · React Bits</title>`
      + `<style>${utilities}\n${stage}\n${css}</style></head><body class="rb-${category}"><!-- ${title} from React Bits (${component.docsUrl}) by David Haz.\n${license.replaceAll('--', '- -')} -->`
      + `<div id="root"></div><script>${js.replaceAll('</script', '<\\/script')}</script></body></html>`;
    await fs.writeFile(path.join(root, `public/motion/${slug}.html`), html);

    const files = [];
    const mainFirst = list => [...list].sort((x, y) => (y.startsWith(`${name}.`) && /x$/.test(y)) - (x.startsWith(`${name}.`) && /x$/.test(x)));
    for (const file of mainFirst(component.files)) files.push({ id: `js-${files.length}`, label: file, fileName: file, source: await read(`${LIB}/content/${category}/${name}/${file}`) });
    for (const file of mainFirst(component.tsFiles).filter(f => !component.files.includes(f))) files.push({ id: `ts-${files.length}`, label: file, fileName: `typescript/${file}`, source: await read(`${LIB}/ts/${category}/${name}/${file}`) });
    const install = `npx jsrepo@latest add https://reactbits.dev/r/${name}-JS-CSS`;
    const readme = `# ${title}\n\nFrom React Bits by David Haz: ${component.docsUrl}\nSource: ${component.sourceUrl}\nLicense: MIT + Commons Clause (${LICENSE_URL}). You may use the component in your own application, website or product. You may not sell, sublicense or redistribute the component itself.\n\n${component.description}\n\nInstall with the upstream registry: ${install}\nDependencies: ${component.dependencies.join(', ') || 'none beyond React'}\n\nThe files are the unmodified upstream JavaScript + CSS version; the TypeScript version is in typescript/. They start with 'use client', so in Next.js they can be imported straight into a page or Server Component.\n`;
    files.push({ id: 'readme', label: 'README.md', fileName: 'README.md', source: readme });
    files.push({ id: 'license', label: 'LICENSE.md', fileName: 'LICENSE.md', source: license });
    const pack = { framework: 'react', label: 'React', component: name, slug, dependencies: component.dependencies, install, usage: component.usage, prompt: readme, bundle: files.map(f => `// FILE: ${f.fileName}\n${f.source}`).join('\n\n'), files };
    const folder = path.join(root, 'public/motion-frameworks', slug);
    await fs.rm(folder, { recursive: true, force: true });
    await fs.mkdir(folder, { recursive: true });
    await fs.writeFile(path.join(folder, 'packages.json'), JSON.stringify([pack]));
    for (const file of files) { const dest = path.join(folder, 'react', file.fileName); await fs.mkdir(path.dirname(dest), { recursive: true }); await fs.writeFile(dest, file.source); }
    matrix.push({ slug, framework: 'react', entry: `/motion-frameworks/${slug}/react/${component.files[0]}`, files: files.length });
  }
  console.log(`React Bits: ${matrix.length} preview pages and React packages.`);
  return matrix;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await buildReactBits();

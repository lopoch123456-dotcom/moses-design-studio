// Writes src/data/react-bits-catalog.json: the fields the site's pages and navigation need,
// without the source file lists and usage code kept in src/data/react-bits.json for the build.
import fs from 'node:fs/promises';
import path from 'node:path';

const FIELDS = ['name', 'category', 'slug', 'title', 'description', 'zhTitle', 'zhDescription', 'docsUrl', 'sourceUrl', 'dependencies'];

export async function writeReactBitsCatalog(root) {
  const data = JSON.parse(await fs.readFile(path.join(root, 'src/data/react-bits.json'), 'utf8'));
  const catalog = {
    upstream: { commit: data.upstream.commit },
    components: data.components.map(c => Object.fromEntries(FIELDS.filter(k => c[k] !== undefined).map(k => [k, c[k]]))),
  };
  const file = path.join(root, 'src/data/react-bits-catalog.json');
  const next = JSON.stringify(catalog) + '\n';
  const prev = await fs.readFile(file, 'utf8').catch(() => '');
  if (prev !== next) await fs.writeFile(file, next);
}

import fs from 'node:fs/promises';
import {DOT_MATRIX_TRIO_COPY} from '../src/data/dot-matrix-trio.mjs';
import {logoSvg, lettersSvg} from './lib/msd-brand.mjs';

export async function buildDotMatrixTrioSource() {
  const css = await fs.readFile('src/lib/motion-core/dot-matrix-trio.css', 'utf8');
  const script = await fs.readFile('src/lib/motion-core/dot-matrix-trio.js', 'utf8');
  // Moses Design Studio logo: the mark path (512 box) drives the canvas shapes via [data-dm-symbol].
  const brand = logoSvg({ className: 'dm-brand-logo', markAttrs: 'data-dm-symbol' });
  const wordmark = lettersSvg({ className: 'dm-wordmark' });
  const posters = ['Ripple', 'Spiral', 'Pulse'].map((name, index) => `<button type="button" class="dm-poster" data-pattern="${name.toLowerCase()}" aria-label="${name} · pause or resume animation" aria-pressed="false"><canvas class="dm-canvas" aria-hidden="true"></canvas><span class="dm-footer">${index === 1 ? `<i class="dm-corner dm-corner--tl" aria-hidden="true"></i>${wordmark}` : `<span class="dm-brand">${brand}</span><span class="dm-copy" lang="en">${DOT_MATRIX_TRIO_COPY[index === 0 ? 'left' : 'right'].join('<br>')}</span><i class="dm-corner dm-corner--br" aria-hidden="true"></i>`}<i class="dm-corner dm-corner--tr" aria-hidden="true"></i></span></button>`).join('');
  const markup = `<main class="dm-scene notranslate" translate="no" aria-label="Dot Matrix Ripple and Spiral"><div class="dm-stage">${posters}</div><span class="dm-status" role="status" aria-live="polite"></span></main>`;
  await fs.writeFile('public/motion/dot-matrix-trio.html', `<!doctype html><html lang="en" translate="no"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dot Matrix Ripple and Spiral</title><style>${css}</style></head><body>${markup}<script>${script}</script></body></html>`);
}

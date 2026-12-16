// Moses Design Studio brand geometry shared by component build scripts.
// Source of truth: design/brand/moses-design-studio/master.json (see BRAND.md).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const master = JSON.parse(fs.readFileSync(path.join(root, 'design/brand/moses-design-studio/master.json'), 'utf8'));

export const BRAND_NAME = 'Moses Design Studio';
/** Mark outline in a 512×512 box: owner-supplied pixel logo, traced (evenodd). */
export const MARK_D = master.mark.d;
export const MARK_SIZE = master.mark.size;
export const WORDMARK = master.wordmark;
const t = WORDMARK.text;
/** viewBox that crops the wordmark to its lettering only. */
export const TEXT_VIEWBOX = `${t.x1} ${t.y1} ${+(t.x2 - t.x1).toFixed(2)} ${+(t.y2 - t.y1).toFixed(2)}`;
export const TEXT_ASPECT = (t.x2 - t.x1) / (t.y2 - t.y1);
export const LOGO_ASPECT = WORDMARK.width / WORDMARK.height;

/** Inline full logo (mark + lettering) in currentColor. `markAttrs` lands on the mark group. */
export function logoSvg({ className = '', markAttrs = '', secondaryOpacity = 0.6 } = {}) {
  const s = WORDMARK.markSize / MARK_SIZE;
  return `<svg${className ? ` class="${className}"` : ''} viewBox="0 0 ${WORDMARK.width} ${WORDMARK.height}" role="img" aria-label="${BRAND_NAME}"><g fill="currentColor"><g ${markAttrs} transform="scale(${s})"><path fill-rule="evenodd" d="${MARK_D}"/></g><path d="${WORDMARK.primary}"/><path d="${WORDMARK.secondary}" opacity="${secondaryOpacity}"/></g></svg>`;
}
/** Inline lettering only, cropped tight. */
export function lettersSvg({ className = '', secondaryOpacity = 0.6 } = {}) {
  return `<svg${className ? ` class="${className}"` : ''} viewBox="${TEXT_VIEWBOX}" role="img" aria-label="${BRAND_NAME}"><g fill="currentColor"><path d="${WORDMARK.primary}"/><path d="${WORDMARK.secondary}" opacity="${secondaryOpacity}"/></g></svg>`;
}
/** Standalone mark SVG document. */
export function markSvg(color = '#000') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512" role="img" aria-label="${BRAND_NAME}"><path fill="${color}" fill-rule="evenodd" d="${MARK_D}"/></svg>`;
}

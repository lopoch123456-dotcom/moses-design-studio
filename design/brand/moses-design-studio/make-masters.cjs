// Kept for reproducibility. Needs opentype.js@1.3.4 (not a project dependency): install it in a scratch folder,
// then run: node make-masters.cjs node_modules/geist/dist/fonts/geist-sans design/brand/moses-design-studio
// One-off generator for the Moses Design Studio brand masters.
// Usage: node make-masters.cjs <geist-font-dir> <output-dir>
const fs = require("fs");
const path = require("path");
const opentype = require("opentype.js");

const [fontDir, outDir] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const medium = opentype.loadSync(path.join(fontDir, "Geist-Medium.ttf"));
const r = (n) => Math.round(n * 100) / 100;

function outline(font, text, x, y, size) {
  const p = font.getPath(text, x, y, size);
  p.commands.forEach((c) => { for (const k of ["x", "y", "x1", "y1", "x2", "y2"]) if (k in c) c[k] = r(c[k]); });
  return { d: p.toPathData(2), box: p.getBoundingBox() };
}

// ---- Mark: the owner-supplied logo (logo-source.png), traced to mark-trace.svg and fitted into 512x512 ----
const S = 512, RX = 0;
const trace = fs.readFileSync(path.join(outDir, "mark-trace.svg"), "utf8");
const [, tw, th] = trace.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number);
const k = S / Math.max(tw, th), ox = (S - tw * k) / 2, oy = (S - th * k) / 2;
// potrace emits pixel edges split at midpoints; drop collinear points, then scale into the 512 box.
const rings = trace.match(/ d="([^"]+)"/)[1].split("M").filter(t => t.trim()).map(t => { const n = t.match(/-?\d+(?:\.\d+)?/g).map(Number); const p = []; for (let i = 0; i < n.length; i += 2) p.push([n[i], n[i + 1]]); if (p.length > 1 && p[0][0] === p.at(-1)[0] && p[0][1] === p.at(-1)[1]) p.pop(); return p; });
const simplify = p => p.filter((c, i) => { const a = p[(i - 1 + p.length) % p.length], b = p[(i + 1) % p.length]; return !((a[0] === c[0] && c[0] === b[0]) || (a[1] === c[1] && c[1] === b[1])); });
const markD = rings.map(simplify).filter(p => p.length > 2).map(p => "M" + p.map(([x, y]) => r(x * k + ox) + " " + r(y * k + oy)).join("L") + "Z").join("");

// ---- Wordmark: mark + "Moses Design Studio", outlined ----------------------------------------
const H = 120, markSize = 120, gap = 30, fontSize = 74;
const baseline = 87; // optical: cap height centred on the mark
const first = outline(medium, "Moses", markSize + gap, baseline, fontSize);
const restX = first.box.x2 + fontSize * 0.27;
const rest = outline(medium, "Design Studio", restX, baseline, fontSize);
const W = Math.ceil(rest.box.x2 + 4);
const scale = markSize / S;

const wordmark = (ink, soft) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Moses Design Studio"><title>Moses Design Studio</title><path id="mark" fill="${ink}" fill-rule="evenodd" clip-rule="evenodd" transform="scale(${scale})" d="${markD}"/><path id="name-primary" fill="${ink}" d="${first.d}"/><path id="name-secondary" fill="${soft}" d="${rest.d}"/></svg>\n`;

fs.writeFileSync(path.join(outDir, "master.json"), JSON.stringify({
  note: "Mark: owner-supplied logo (logo-source.png) traced with potrace (threshold 200) and fitted into 512x512. Wordmark lettering: Geist Medium outlines (SIL OFL 1.1).",
  mark: { size: S, radius: RX, d: markD },
  wordmark: { width: W, height: H, markSize, text: { x1: r(first.box.x1), y1: r(Math.min(first.box.y1, rest.box.y1)), x2: r(rest.box.x2), y2: r(Math.max(first.box.y2, rest.box.y2)) }, primary: first.d, secondary: rest.d },
}, null, 2));
fs.writeFileSync(path.join(outDir, "wordmark.svg"), wordmark("#0a0a0a", "#0a0a0a99"));
fs.writeFileSync(path.join(outDir, "wordmark-white.svg"), wordmark("#ffffff", "#ffffffa6"));
console.log({ W, H, markBox: [r(tw * k), r(th * k)], markBytes: markD.length });

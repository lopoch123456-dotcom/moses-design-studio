// Kept for reproducibility. Needs potrace@2.1.8 (not a project dependency) in a scratch folder.
// Run: T=200 node trace-logo.cjs logo-source.png mark-trace.svg <path-to>/node_modules/sharp
// Trace the user's pixel logo into a crisp vector. node trace-logo.cjs <png> <out.svg> <sharpPath>
const [png, out, sharpPath] = process.argv.slice(2);
const sharp = require(sharpPath);
const potrace = require('potrace');
const fs = require('fs');
(async () => {
  const S = 8;
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // Ink = alpha >= 50%. Paint ink black on white, scaled S× with hard pixel edges.
  const W = info.width * S, H = info.height * S, buf = Buffer.alloc(W * H, 255);
  let ink = 0;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    if (data[(y * info.width + x) * 4 + 3] < +(process.env.T || 128)) continue;
    ink++;
    for (let j = 0; j < S; j++) buf.fill(0, (y * S + j) * W + x * S, (y * S + j) * W + x * S + S);
  }
  const bitmap = await sharp(buf, { raw: { width: W, height: H, channels: 1 } }).png().toBuffer();
  potrace.trace(bitmap, { turdSize: 4, alphaMax: 0, optCurve: false, threshold: 128 }, (err, svg) => {
    if (err) throw err;
    fs.writeFileSync(out, svg);
    const d = svg.match(/ d="([^"]+)"/)[1];
    console.log({ src: info.width + 'x' + info.height, ink, svgBytes: svg.length, dBytes: d.length });
  });
})();

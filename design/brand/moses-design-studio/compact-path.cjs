// Rewrites a rectilinear M/L/Z path as relative h/v steps. Geometry is identical
// to two decimals: every step is the difference of the rounded absolute points.
const r = n => Math.round(n * 100);
const f = n => { const s = (n / 100).toFixed(2).replace(/\.?0+$/, ''); return s.replace(/^(-?)0\./, '$1.'); };
function compactPath(d) {
  let out = '', cx = 0, cy = 0, sx = 0, sy = 0;
  for (const [, cmd, args] of d.matchAll(/([MLZ])([^MLZ]*)/gi)) {
    const nums = (args.match(/-?\d*\.?\d+/g) || []).map(Number);
    if (cmd === 'Z' || cmd === 'z') { out += 'z'; cx = sx; cy = sy; continue; }
    for (let i = 0; i < nums.length; i += 2) {
      const x = r(nums[i]), y = r(nums[i + 1]);
      if (cmd === 'M' && i === 0) { out += `${out ? 'm' : 'M'}${out ? f(x - cx) : f(x)} ${out ? f(y - cy) : f(y)}`.replace(/ -/g, '-'); sx = x; sy = y; }
      else if (y === cy) out += 'h' + f(x - cx);
      else if (x === cx) out += 'v' + f(y - cy);
      else out += 'l' + f(x - cx) + (y - cy < 0 ? '' : ' ') + f(y - cy);
      cx = x; cy = y;
    }
  }
  return out;
}
module.exports = { compactPath };
if (require.main === module) {
  const fs = require('fs'), path = require('path');
  const file = path.join(__dirname, 'master.json');
  const master = JSON.parse(fs.readFileSync(file, 'utf8'));
  const before = master.mark.d.length;
  master.mark.d = compactPath(master.mark.d);
  fs.writeFileSync(file, JSON.stringify(master, null, 2) + '\n');
  console.log(`mark path ${before} -> ${master.mark.d.length} chars`);
}

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

// Moses Design Studio brand assets. Masters live in design/brand/moses-design-studio:
// master.json holds the mark outline; wordmark*.svg are Geist outlines (SIL OFL 1.1).
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const brand = path.join(root, "design/brand/moses-design-studio");
const publicDir = path.join(root, "public");
const master = JSON.parse(await fs.readFile(path.join(brand, "master.json"), "utf8"));
const markD = master.mark.d;
const shape = color => '<path fill="' + color + '" fill-rule="evenodd" clip-rule="evenodd" d="' + markD + '"/>';
const mark = color => '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512" role="img" aria-label="Moses Design Studio"><title>Moses Design Studio</title>' + shape(color) + '</svg>\n';
const wordmarks = {
  "#000": await fs.readFile(path.join(brand, "wordmark.svg"), "utf8"),
  "#fff": await fs.readFile(path.join(brand, "wordmark-white.svg"), "utf8"),
};
const wordmark = color => wordmarks[color];
// Favicon and app icon: the owner's light-grey logo on a near-black tile, as in the original artwork.
const inset = (scale) => { const o = (512 - 512 * scale) / 2; return '<g transform="translate(' + o + ' ' + o + ') scale(' + scale + ')">' + shape("#f2f2f2") + '</g>'; };
const favicon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#0a0a0a"/>' + inset(0.82) + '</svg>\n';
const appIcon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#0a0a0a"/>' + inset(0.7) + '</svg>\n';
const { width: wmW } = master.wordmark;
const og = '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#0a0a0a"/>'
  + wordmark("#fff").trim().replace("<svg ", '<svg x="100" y="210" ').replace(/width="\d+" height="\d+"/, 'width="' + wmW + '" height="120"')
  + '<text x="104" y="420" fill="#a3a3a3" font-family="Geist,Segoe UI,Arial,sans-serif" font-size="30">A personal study library of web interactions and motion</text><path d="M100 520h1000" stroke="#2a2a2a"/></svg>\n';
const textFiles = {
  "msd-mark.svg": mark("#000"),
  "msd-logo.svg": wordmark("#fff"),
  "logo.svg": wordmark("#fff"),
  "logo-icon.svg": mark("#fff"),
  "favicon.svg": favicon,
  "msd-og.svg": og,
};
for (const [name, data] of Object.entries(textFiles)) await fs.writeFile(path.join(publicDir, name), data);
await fs.writeFile(path.join(brand, "mark.svg"), mark("#000"));
await fs.writeFile(path.join(brand, "mark-white.svg"), mark("#fff"));
await sharp(Buffer.from(mark("#000"))).resize(1024, 1024).png().toFile(path.join(brand, "mark.png"));
for (const [name, size] of [["apple-touch-icon.png", 180], ["icon-192.png", 192], ["icon-512.png", 512]]) {
  await sharp(Buffer.from(appIcon)).resize(size, size).png().toFile(path.join(publicDir, name));
}
await sharp(Buffer.from(og)).png().toFile(path.join(publicDir, "msd-og.png"));
// Modern ICO container with PNG frames, keeping the fallback browser icon in sync.
const frames = await Promise.all([16, 32, 48].map(size => sharp(Buffer.from(favicon)).resize(size, size).png().toBuffer().then(data => ({ size, data }))));
const header = Buffer.alloc(6 + frames.length * 16);
header.writeUInt16LE(1, 2); header.writeUInt16LE(frames.length, 4);
let pos = header.length;
frames.forEach((frame, i) => {
  const start = 6 + i * 16;
  header[start] = frame.size; header[start + 1] = frame.size;
  header.writeUInt16LE(1, start + 4); header.writeUInt16LE(32, start + 6);
  header.writeUInt32LE(frame.data.length, start + 8); header.writeUInt32LE(pos, start + 12);
  pos += frame.data.length;
});
await fs.writeFile(path.join(publicDir, "favicon.ico"), Buffer.concat([header, ...frames.map(x => x.data)]));
console.log(JSON.stringify({ brandFiles: path.relative(root, brand), updatedAssets: [...Object.keys(textFiles), "apple-touch-icon.png", "icon-192.png", "icon-512.png", "msd-og.png", "favicon.ico"] }, null, 2));

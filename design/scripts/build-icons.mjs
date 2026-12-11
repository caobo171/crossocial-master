// Builds every raster icon from the Crossocial mark, so no PNG drifts from the SVG.
//
// Suite (from brand/crossocial-mark.svg):
//   brand/crossocial-mark-1024.png   the mark on a transparent background
//   brand/icons/icon-{16..512}.png    the mark at 78% on a white square (favicon, touch icon)
//   brand/icons/favicon.ico           16, 32 and 48 px
//
// Apps (brand/apps/<id>/, one per product in products.json):
//   mark.svg      the mark with the product's colour on the warm curve and the product's
//                 signal (a white glyph) inside the top-right node, transparent
//   icon.svg      that mark on a white rounded tile with a hairline edge
//   icon-{16..1024}.png, favicon.ico
//
//   node design/scripts/build-icons.mjs [path/to/sharp]
//
// Without an argument it loads sharp from ../email's node_modules.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sharp = createRequire(join(root, '../email/package.json'))(process.argv[2] ?? 'sharp');
const products = JSON.parse(readFileSync(join(root, 'products.json'), 'utf8')).products;

const png = (svg, size) => sharp(Buffer.from(svg), { density: Math.ceil((72 * size) / 100) * 2 }).resize(size, size).png();

// ICO: 6-byte header, a 16-byte directory entry per image, then the PNG payloads.
function ico(pngs, sizes) {
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  sizes.forEach((size, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(size, e);
    header.writeUInt8(size, e + 1);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(pngs[i].length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += pngs[i].length;
  });
  return Buffer.concat([header, ...pngs]);
}

// ---- Suite ----------------------------------------------------------------

const suiteMark = readFileSync(join(root, 'brand/crossocial-mark.svg'), 'utf8');
await png(suiteMark, 1024).toFile(join(root, 'brand/crossocial-mark-1024.png'));

async function suiteIcon(size) {
  const inner = Math.round(size * 0.78);
  const markPng = await png(suiteMark, inner).toBuffer();
  const pad = Math.round((size - inner) / 2);
  return sharp({ create: { width: size, height: size, channels: 4, background: '#ffffff' } })
    .composite([{ input: markPng, left: pad, top: pad }])
    .png()
    .toBuffer();
}

for (const size of [16, 32, 48, 96, 150, 180, 192, 512]) {
  writeFileSync(join(root, `brand/icons/icon-${size}.png`), await suiteIcon(size));
}
writeFileSync(join(root, 'brand/icons/favicon.ico'), ico(await Promise.all([16, 32, 48].map(suiteIcon)), [16, 32, 48]));

// ---- Apps -----------------------------------------------------------------

// The mark's cool side, the same in every app.
const COOL = ['#4433FF', '#7B3FF0'];

// Warm side per app: node colour, then the middle of the curve. Social keeps the mark's own.
const COLORS = {
  social: ['#FF7A4D', '#FF4F6D'],
  seo: ['#10B981', '#34D399'],
  email: ['#0EA5E9', '#38BDF8'],
  newsletter: ['#F59E0B', '#FBBF24'],
  insights: ['#84CC16', '#A3E635'],
  care: ['#EC4899', '#F472B6'],
};

// Signals, drawn on a 24-unit grid and placed in the top-right node.
const line = (w = 3.3) => `fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const SIGNALS = {
  social: `<path d="M12 20.5 C 4.5 15.5 3 11 3.8 8.3 C 4.7 5.4 8.6 4.2 12 7.6 C 15.4 4.2 19.3 5.4 20.2 8.3 C 21 11 19.5 15.5 12 20.5 Z" fill="#fff"/>`,
  seo: `<circle cx="10.5" cy="10.5" r="6" ${line()}/><path d="M15 15 L 20 20" ${line(3.8)}/>`,
  email: `<rect x="3" y="5.5" width="18" height="13" rx="2.5" ${line()}/><path d="M4.5 7.5 L 12 13 L 19.5 7.5" ${line()}/>`,
  newsletter: `<rect x="5" y="3" width="14" height="18" rx="2.5" ${line()}/><path d="M8.5 8 H 15.5" ${line(3.6)}/><path d="M8.5 12.5 H 15.5 M8.5 16.5 H 12.5" ${line(2.6)}/>`,
  insights: `<path d="M9 18 H 15 M10 21 H 14" ${line(2.8)}/><path d="M12 3 A 6.5 6.5 0 0 1 16.5 14.2 C 15.6 15 15 15.8 15 17 H 9 C 9 15.8 8.4 15 7.5 14.2 A 6.5 6.5 0 0 1 12 3 Z" ${line()}/>`,
  care: `<path d="M5.5 4.5 H 18.5 A 2.5 2.5 0 0 1 21 7 V 14.5 A 2.5 2.5 0 0 1 18.5 17 H 11 L 6.5 20.5 V 17 H 5.5 A 2.5 2.5 0 0 1 3 14.5 V 7 A 2.5 2.5 0 0 1 5.5 4.5 Z" ${line()}/><circle cx="8" cy="10.75" r="1.7" fill="#fff"/><circle cx="12" cy="10.75" r="1.7" fill="#fff"/><circle cx="16" cy="10.75" r="1.7" fill="#fff"/>`,
};

// The signal node is larger than the other three (15) to hold its glyph; SIGNAL_SCALE sizes the
// glyph (1 = 24 units). Both can be tried without editing: SIGNAL_NODE=26 SIGNAL_SCALE=1.5 node ...
const SIGNAL_NODE = Number(process.env.SIGNAL_NODE ?? 26);
const SIGNAL_SCALE = Number(process.env.SIGNAL_SCALE ?? 1.55);

// The big node reaches past the 100 grid, so the app mark is framed by its real bounds: a square
// viewBox for mark.svg, and a scale and offset that centre it in the tile at 72 units across.
const bounds = { x0: 3, x1: Math.max(97, 82 + SIGNAL_NODE), y0: Math.min(5, 20 - SIGNAL_NODE), y1: 95 };
const side = Math.max(bounds.x1 - bounds.x0, bounds.y1 - bounds.y0);
const cx = (bounds.x0 + bounds.x1) / 2;
const cy = (bounds.y0 + bounds.y1) / 2;
const fit = 72 / side;
const tile = `translate(${(50 - cx * fit).toFixed(2)} ${(50 - cy * fit).toFixed(2)}) scale(${fit.toFixed(4)})`;
const markViewBox = [cx - side / 2 - 2, cy - side / 2 - 2, side + 4, side + 4].map((n) => +n.toFixed(2)).join(' ');

function appMarkBody(id) {
  const [main, mid] = COLORS[id];
  const g = 82 - 12 * SIGNAL_SCALE;
  const h = 20 - 12 * SIGNAL_SCALE;
  return `<defs>
    <linearGradient id="warm-${id}" gradientUnits="userSpaceOnUse" x1="18" y1="80" x2="82" y2="20">
      <stop offset="0" stop-color="${main}"/>
      <stop offset="0.5" stop-color="${mid}"/>
      <stop offset="1" stop-color="${main}"/>
    </linearGradient>
    <linearGradient id="cool-${id}" gradientUnits="userSpaceOnUse" x1="18" y1="20" x2="82" y2="80">
      <stop offset="0" stop-color="${COOL[0]}"/>
      <stop offset="0.5" stop-color="${COOL[1]}"/>
      <stop offset="1" stop-color="${COOL[0]}"/>
    </linearGradient>
  </defs>
  <g fill="none" stroke-width="15" stroke-linecap="round">
    <path d="M18 80 C 44 74, 54 28, 82 20" stroke="url(#warm-${id})"/>
    <path d="M18 20 C 44 26, 54 72, 82 80" stroke="url(#cool-${id})"/>
  </g>
  <circle cx="18" cy="80" r="15" fill="${main}"/>
  <circle cx="18" cy="20" r="15" fill="${COOL[0]}"/>
  <circle cx="82" cy="80" r="15" fill="${COOL[0]}"/>
  <circle cx="82" cy="20" r="${SIGNAL_NODE}" fill="${main}"/>
  <g transform="translate(${g.toFixed(2)} ${h.toFixed(2)}) scale(${SIGNAL_SCALE})">${SIGNALS[id]}</g>`;
}

const svgDoc = (body, viewBox = '0 0 100 100') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">\n  ${body}\n</svg>\n`;

for (const { id } of products) {
  if (!COLORS[id] || !SIGNALS[id]) throw new Error(`No colours or signal for product "${id}"`);
  const dir = join(root, 'brand/apps', id);
  mkdirSync(dir, { recursive: true });
  const body = appMarkBody(id);
  const icon = svgDoc(`<rect x="0.5" y="0.5" width="99" height="99" rx="21.5" fill="#fff" stroke="#E0E1E6"/>
  <g transform="${tile}">${body}</g>`);
  writeFileSync(join(dir, 'mark.svg'), svgDoc(body, markViewBox));
  writeFileSync(join(dir, 'icon.svg'), icon);
  for (const size of [16, 32, 48, 96, 150, 180, 192, 512, 1024]) {
    await png(icon, size).toFile(join(dir, `icon-${size}.png`));
  }
  const small = await Promise.all([16, 32, 48].map((s) => png(icon, s).toBuffer()));
  writeFileSync(join(dir, 'favicon.ico'), ico(small, [16, 32, 48]));
}

console.log(`icons rebuilt: suite and ${products.length} apps`);

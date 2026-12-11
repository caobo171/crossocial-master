// Copies each product's own icon (brand/apps/<id>/mark.svg) into that product's repository,
// over the files that app already serves, so no link or manifest has to change.
//
//   node design/scripts/apply-app-icons.mjs [--dry-run]
//
// Run build-icons.mjs first. Every target keeps its file name, size and kind:
//   svg          the product mark as is
//   square       the mark at 78% on a white square (opaque PNGs: touch icons, tiles, logos)
//   transparent  the mark at 90% on a transparent square
//   badge        transparent, with Care's red unread dot in the top-right corner
//   ico          16, 32 and 48 px white squares
// The PNG size comes from the file being replaced. Files that hold a wordmark (horizontal
// lockups) are left alone: they are not squares and are listed under SKIPPED below.
//
// Each app also gets every product's mark as brand/apps/<id>.svg in its public folder, for the
// suite switcher, which shows each product with its own icon.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const suite = join(root, '..');
const sharp = createRequire(join(suite, 'email/package.json'))('sharp');
const dryRun = process.argv.includes('--dry-run');

const TARGETS = {
  social: {
    repo: 'social/apps/web',
    files: {
      'public/brand/crossocial-mark.svg': 'svg',
      'app/icon.png': 'square',
      'public/brand/crossocial-logo-120.png': 'square',
      'public/brand/crossocial-square-512.png': 'square',
      'public/brand/crossocial-square.png': 'square',
    },
  },
  seo: {
    repo: 'seo/src/public',
    files: {
      'brand/crossocial-mark.svg': 'svg',
      'android-chrome-192x192.png': 'square',
      'android-chrome-512x512.png': 'square',
      'apple-touch-icon.png': 'square',
      'favicon-16x16.png': 'square',
      'favicon-32x32.png': 'square',
      'favicon.png': 'square',
      'transparent-logo.png': 'square',
      'favicon.ico': 'ico',
    },
  },
  email: {
    repo: 'email/apps/web/public',
    files: {
      'brand/crossocial-mark.svg': 'svg',
      'assets/logo.svg': 'svg',
      'favicon/favicon.svg': 'svg',
      'assets/logo.png': 'square',
      'favicon/android-chrome-192x192.png': 'square',
      'favicon/android-chrome-512x512.png': 'square',
      'favicon/apple-touch-icon.png': 'square',
      'favicon/favicon-16x16.png': 'square',
      'favicon/favicon-32x32.png': 'square',
      'favicon/mstile-150x150.png': 'square',
      'favicon.ico': 'ico',
      'favicon/favicon.ico': 'ico',
    },
  },
  newsletter: {
    // The app's brand files and Next's root icons (the public site). public/favicon.ico and
    // public/icon-*.png belong to the public newsletter archive pages, not to the product.
    repo: 'newsletter',
    files: {
      'public/brand/crossocial-mark.svg': 'svg',
      'public/brand/crossocial-apple-touch-icon.png': 'square',
      'public/brand/crossocial-favicon.ico': 'ico',
      'app/icon.svg': 'svg',
      'app/apple-icon.png': 'square',
    },
  },
  insights: {
    // Quackback's favicon.ico (tab icon on the team's pages) and logo.png (default workspace icon).
    repo: 'insights/apps/web/public',
    files: {
      'brand/crossocial-mark.svg': 'svg',
      'favicon.ico': 'ico',
      'logo.png': 'square',
    },
  },
  care: {
    repo: 'addons/care/public',
    files: {
      'brand/crossocial-mark.svg': 'svg',
      'brand-assets/logo_thumbnail.svg': 'svg',
      ...Object.fromEntries(
        ['36x36', '48x48', '72x72', '96x96', '144x144', '192x192'].map((s) => [`android-icon-${s}.png`, 'square']),
      ),
      ...Object.fromEntries(
        ['57x57', '60x60', '72x72', '76x76', '114x114', '120x120', '144x144', '152x152', '180x180'].map((s) => [
          `apple-icon-${s}.png`,
          'square',
        ]),
      ),
      'apple-icon.png': 'square',
      'apple-icon-precomposed.png': 'square',
      'apple-touch-icon.png': 'square',
      'apple-touch-icon-precomposed.png': 'square',
      'favicon-16x16.png': 'transparent',
      'favicon-32x32.png': 'transparent',
      'favicon-96x96.png': 'transparent',
      'favicon-512x512.png': 'transparent',
      'favicon-badge-16x16.png': 'badge',
      'favicon-badge-32x32.png': 'badge',
      'favicon-badge-96x96.png': 'badge',
      'ms-icon-70x70.png': 'transparent',
      'ms-icon-144x144.png': 'transparent',
      'ms-icon-150x150.png': 'transparent',
      'ms-icon-310x310.png': 'transparent',
    },
  },
};

const SKIPPED = [
  'social/apps/web/public/brand/crossocial-horizontal.png (wordmark lockup)',
  'addons/care/public/brand-assets/logo.svg and logo_dark.svg (wordmark lockups)',
  'email/apps/web/public/favicon/safari-pinned-tab.svg (one-colour mask icon)',
];

const markPng = (svg, size) => sharp(Buffer.from(svg), { density: Math.ceil((72 * size) / 100) * 2 }).resize(size, size).png().toBuffer();

async function onSquare(svg, size, share, background) {
  const inner = Math.max(1, Math.round(size * share));
  const pad = Math.round((size - inner) / 2);
  return sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: await markPng(svg, inner), left: pad, top: pad }])
    .png()
    .toBuffer();
}

const WHITE = '#ffffff';
const CLEAR = { r: 0, g: 0, b: 0, alpha: 0 };

const RENDER = {
  square: (svg, size) => onSquare(svg, size, 0.78, WHITE),
  transparent: (svg, size) => onSquare(svg, size, 0.9, CLEAR),
  async badge(svg, size) {
    const base = await onSquare(svg, size, 0.9, CLEAR);
    const dot = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="78" cy="22" r="21" fill="#EF4444" stroke="#fff" stroke-width="4"/></svg>`,
    );
    const dotPng = await sharp(dot, { density: Math.ceil((72 * size) / 100) * 2 }).resize(size, size).png().toBuffer();
    return sharp(base).composite([{ input: dotPng }]).png().toBuffer();
  },
};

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

let written = 0;
for (const [id, { repo, files }] of Object.entries(TARGETS)) {
  const svg = readFileSync(join(root, 'brand/apps', id, 'mark.svg'), 'utf8');
  for (const [file, kind] of Object.entries(files)) {
    const path = join(suite, repo, file);
    if (!existsSync(path)) throw new Error(`Missing target ${repo}/${file}: has the app moved it?`);
    let out;
    if (kind === 'svg') out = svg;
    else if (kind === 'ico') {
      const sizes = [16, 32, 48];
      out = ico(await Promise.all(sizes.map((s) => RENDER.square(svg, s))), sizes);
    } else {
      const { width, height } = await sharp(path).metadata();
      if (width !== height) throw new Error(`${repo}/${file} is ${width}x${height}, not a square`);
      out = await RENDER[kind](svg, width);
    }
    if (!dryRun) writeFileSync(path, out);
    written++;
    console.log(`${dryRun ? 'would write' : 'wrote'} ${repo}/${file} (${kind})`);
  }
}
// The public folder of each app, where the switcher reads /brand/apps/<id>.svg.
const PUBLIC_DIRS = {
  social: 'social/apps/web/public',
  seo: 'seo/src/public',
  email: 'email/apps/web/public',
  newsletter: 'newsletter/public',
  insights: 'insights/apps/web/public',
  care: 'addons/care/public',
};
for (const dir of Object.values(PUBLIC_DIRS)) {
  const out = join(suite, dir, 'brand/apps');
  if (!dryRun) mkdirSync(out, { recursive: true });
  for (const id of Object.keys(TARGETS)) {
    if (!dryRun) writeFileSync(join(out, `${id}.svg`), readFileSync(join(root, 'brand/apps', id, 'mark.svg')));
    written++;
  }
  console.log(`${dryRun ? 'would write' : 'wrote'} ${dir}/brand/apps/{${Object.keys(TARGETS).join(',')}}.svg`);
}

console.log(`\n${written} files${dryRun ? ' to write' : ' written'}. Left alone:\n  ${SKIPPED.join('\n  ')}`);

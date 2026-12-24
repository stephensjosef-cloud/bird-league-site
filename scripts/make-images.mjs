// Makes the small WebP copies of the site's pictures that lib/image-loader.ts
// points at, in public/_img. It runs before every build and before `next dev`,
// so a new picture in public/ needs nothing extra. It does the job Vercel's
// image service used to do, once at build time, so any host can serve the site.

import { mkdir, readdir, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import sharp from 'sharp';
import { IMAGE_WIDTHS } from '../lib/image-widths.mjs';

const PUBLIC = 'public';
const OUT = join(PUBLIC, '_img');
const SOURCES = ['bird-league-logo.png', 'landing', 'merch', 'games'];

async function files(path) {
  if ((await stat(join(PUBLIC, path))).isFile()) return [path];
  const names = await readdir(join(PUBLIC, path));
  return names.filter((n) => /\.(png|jpe?g)$/i.test(n)).map((n) => `${path}/${n}`);
}

const all = (await Promise.all(SOURCES.map(files))).flat();

await Promise.all(
  all.flatMap((file) =>
    IMAGE_WIDTHS.map(async (width) => {
      const out = join(OUT, `${file}.${width}.webp`);
      await mkdir(dirname(out), { recursive: true });
      await sharp(join(PUBLIC, file)).resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(out);
    }),
  ),
);

console.log(`Pictures: ${all.length} files at ${IMAGE_WIDTHS.length} widths in ${OUT}`);

// Generates the panorama variants from the high-resolution source.
// Usage: node scripts/generate-panoramas.mjs [source]
// Default source: public/panoramas/kueche-photosphere.webp (7096 × 3548, kept unchanged).
// Outputs next to it: -4096.webp (standard) and -1024.webp (preview). The 2:1
// equirectangular projection and composition are preserved (plain proportional resize),
// so hotspot angles stay valid for every variant.
import path from 'node:path';
import sharp from 'sharp';

const source = process.argv[2] ?? 'public/panoramas/kueche-photosphere.webp';
const { dir, name } = path.parse(source);

const variants = [
  { suffix: '4096', width: 4096, quality: 82 },
  { suffix: '1024', width: 1024, quality: 72 },
];

const meta = await sharp(source).metadata();
if (!meta.width || !meta.height || meta.width !== meta.height * 2) {
  throw new Error(`${source} is not a 2:1 equirectangular image (${meta.width} × ${meta.height})`);
}

for (const { suffix, width, quality } of variants) {
  const target = path.join(dir, `${name}-${suffix}.webp`);
  const info = await sharp(source)
    .resize(width, width / 2, { kernel: 'lanczos3' })
    .webp({ quality, effort: 6 })
    .toFile(target);
  console.log(`${target}: ${info.width} × ${info.height}, ${Math.round(info.size / 1024)} KB`);
}

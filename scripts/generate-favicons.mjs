// Renders the raster favicons from public/favicon.svg (vectorised from the provided
// MIAU WERK logo, src/assets/brand/miau-werk-logo.png). Usage: node scripts/generate-favicons.mjs
//
//   public/favicon-16x16.png, public/favicon-32x32.png
//   public/apple-touch-icon.png  180 × 180, opaque square (iOS rounds the corners itself)
//   public/favicon.ico           16, 32 and 48 px PNG images in one ICO container
import fs from 'node:fs';
import sharp from 'sharp';

const svg = fs.readFileSync('public/favicon.svg', 'utf8');
const forest = '#314e44';

/**
 * Small sizes get a same-coloured outline on the mark (in path units) so the thin cat
 * lines stay visible at 16 and 32 px; the shape itself is unchanged.
 */
const SMALL_SIZE_OUTLINE = { 16: 30, 32: 28, 48: 18 };

/** Renders the SVG at the given size; `square` drops the rounded tile corners. */
async function render(size, square = false) {
  let source = square ? svg.replace(/ rx="\d+"/, '') : svg;
  const outline = SMALL_SIZE_OUTLINE[size];
  if (outline) {
    source = source.replace(
      'fill="#fafaf8"',
      `fill="#fafaf8" stroke="#fafaf8" stroke-width="${outline}" stroke-linejoin="round"`,
    );
  }
  return sharp(Buffer.from(source), { density: (72 * size) / 64 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** ICO container with PNG-encoded images (supported by all current browsers). */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, index) => {
    const entry = 6 + index * 16;
    header.writeUInt8(size >= 256 ? 0 : size, entry);
    header.writeUInt8(size >= 256 ? 0 : size, entry + 1);
    header.writeUInt8(0, entry + 2);
    header.writeUInt8(0, entry + 3);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.data)]);
}

const write = (file, data) => {
  fs.writeFileSync(file, data);
  console.log(`${file}: ${data.length} bytes`);
};

write('public/favicon-16x16.png', await render(16));
write('public/favicon-32x32.png', await render(32));
const apple = await sharp(await render(180, true))
  .flatten({ background: forest })
  .png()
  .toBuffer();
write('public/apple-touch-icon.png', apple);
write(
  'public/favicon.ico',
  ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await render(size) })))),
);

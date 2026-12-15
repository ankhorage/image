import { expect, test } from 'bun:test';

import sharp from 'sharp';

import { normalizeImageRgbaAsync } from '../../../recognition.js';

/*** Encode a 3x2 PNG whose EXIF orientation 6 requires a clockwise quarter turn. */
async function createRotatedFixtureAsync(): Promise<Uint8Array> {
  const pixels = Buffer.from([
    ...[255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255],
    ...[255, 255, 0, 255, 0, 255, 255, 255, 255, 0, 255, 255],
  ]);
  const png = await sharp(pixels, { raw: { channels: 4, height: 2, width: 3 } })
    .withMetadata({ orientation: 6 })
    .png()
    .toBuffer();
  return Uint8Array.from(png);
}

test('returns orientation-corrected pixels and encoded bytes from the same source', async () => {
  const source = await createRotatedFixtureAsync();
  const normalized = await normalizeImageRgbaAsync(source);

  expect([normalized.width, normalized.height]).toEqual([2, 3]);
  expect(normalized.data).toHaveLength(2 * 3 * 4);

  const decoded = await sharp(Buffer.from(normalized.encoded))
    .raw()
    .toBuffer({ resolveWithObject: true });
  expect([decoded.info.width, decoded.info.height, decoded.info.channels]).toEqual([2, 3, 4]);
  expect([...decoded.data]).toEqual([...normalized.data]);

  const metadata = await sharp(Buffer.from(normalized.encoded)).metadata();
  expect(metadata.format).toBe('png');
  expect(metadata.orientation ?? 1).toBe(1);
});

import type { NormalizedRgbaImage } from '../../../types/recognition.js';
import { loadSharpAsync } from '../../../utils/loadSharpAsync.js';

/*** Decode an image into orientation-corrected, alpha-inclusive RGBA pixels. */
export async function normalizeImageRgbaAsync(
  input: string | Uint8Array,
): Promise<NormalizedRgbaImage> {
  const sharp = await loadSharpAsync();
  const { data, info } = await sharp(typeof input === 'string' ? input : Buffer.from(input))
    .rotate()
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data: Uint8Array.from(data), height: info.height, width: info.width };
}

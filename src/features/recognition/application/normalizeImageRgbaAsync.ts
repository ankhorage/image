import type { NormalizedEncodedRgbaImage } from '../../../types/recognition.js';
import { loadSharpAsync } from '../../../utils/loadSharpAsync.js';

/***
 * Decode an image into orientation-corrected, alpha-inclusive RGBA pixels and return lossless PNG
 * bytes of the same corrected image, so OCR on the bytes and graph coordinates share one system.
 */
export async function normalizeImageRgbaAsync(
  input: string | Uint8Array,
): Promise<NormalizedEncodedRgbaImage> {
  const sharp = await loadSharpAsync();
  const encoded = await sharp(typeof input === 'string' ? input : Buffer.from(input))
    .rotate()
    .ensureAlpha()
    .png()
    .toBuffer();
  // Pixels come from the encoded bytes themselves, which guarantees the two stay aligned.
  const { data, info } = await sharp(encoded).raw().toBuffer({ resolveWithObject: true });
  return {
    data: Uint8Array.from(data),
    encoded: Uint8Array.from(encoded),
    height: info.height,
    width: info.width,
  };
}

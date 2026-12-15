import type { OptimizeInput } from '../../../types/processing.js';
import { loadSharpAsync } from '../../../utils/loadSharpAsync.js';

/*** Re-encode an image in the original format with tuned quality settings to minimize file size. */
export async function optimizeImageAsync(input: OptimizeInput): Promise<void> {
  const sharp = await loadSharpAsync();
  const meta = await sharp(input.input).metadata();
  const { format } = meta;
  const allowedFormats = ['jpeg', 'png', 'webp', 'avif', 'tiff', 'gif'] as const;
  const targetFormat = allowedFormats.includes(format as (typeof allowedFormats)[number])
    ? (format as (typeof allowedFormats)[number])
    : 'jpeg';
  await sharp(input.input)
    .toFormat(targetFormat, { quality: input.quality, lossless: input.lossless })
    .toFile(input.output);
}

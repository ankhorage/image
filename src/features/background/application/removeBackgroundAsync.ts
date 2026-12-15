import { pipeline } from '@huggingface/transformers';

import type { RemoveBackgroundInput, RemoveBackgroundResult } from '../../../types/background.js';
import { loadSharpAsync } from '../../../utils/loadSharpAsync.js';
import { combineAlpha } from '../domain/combineAlpha.js';

// Xenova/isnet-general-use: IS-Net General Use model, MIT License.
// Replaces briaai/RMBG-1.4 which carries a non-commercial restriction.
// Supports general objects and products, not restricted to clothing or portraits.
const BACKGROUND_REMOVAL_MODEL = 'Xenova/isnet-general-use';

let remover: Awaited<ReturnType<typeof pipeline>> | undefined;

/***
 * Remove the background from an image using IS-Net (general use) and write the result as a PNG
 * with an alpha channel. Combines the generated foreground mask with any existing source alpha channel so
 * previously transparent pixels remain transparent. The model is loaded lazily on the first call.
 *
 * @title Background removal model
 * Model: Xenova/isnet-general-use (IS-Net General Use), License: MIT.
 */
export async function removeBackgroundAsync(
  input: RemoveBackgroundInput,
): Promise<RemoveBackgroundResult> {
  const sharp = await loadSharpAsync();
  remover ??= await pipeline('image-segmentation', BACKGROUND_REMOVAL_MODEL, { device: 'cpu' });
  const sourceSharp = sharp(input.input);
  const { width, height } = await sourceSharp.metadata();
  if (!width || !height) throw new Error('IMAGE_METADATA_UNAVAILABLE');
  const rawOutput = await (remover as (img: string) => Promise<unknown>)(input.input);
  const items = Array.isArray(rawOutput) ? rawOutput : [];
  const foreground = items.at(0) as
    | undefined
    | { mask: { channels: number; data: ArrayBufferLike; height: number; width: number } };
  if (!foreground) {
    throw new Error('IMAGE_BACKGROUND_REMOVAL_FAILED');
  }
  const { mask } = foreground;
  const maskAlpha = await sharp(Buffer.from(mask.data), {
    raw: { width: mask.width, height: mask.height, channels: mask.channels as 1 | 2 | 3 | 4 },
  })
    .resize(width, height)
    .greyscale()
    .raw()
    .toBuffer();
  // Preserve the source transparency: multiply the original alpha by the foreground mask.
  const originalAlpha = await sharp(input.input).ensureAlpha().extractChannel(3).raw().toBuffer();
  await sharp(input.input)
    .removeAlpha()
    .joinChannel(combineAlpha(originalAlpha, maskAlpha), { raw: { width, height, channels: 1 } })
    .png()
    .toFile(input.output);
  return { output: input.output, width, height };
}

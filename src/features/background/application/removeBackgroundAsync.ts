import { pipeline } from '@huggingface/transformers';
import sharp from 'sharp';

import type { RemoveBackgroundInput, RemoveBackgroundResult } from '../../../types/background.js';

// Xenova/isnet-general-use: IS-Net General Use model, MIT License.
// Replaces briaai/RMBG-1.4 which carries a non-commercial restriction.
// Supports general objects and products, not restricted to clothing or portraits.
const BACKGROUND_REMOVAL_MODEL = 'Xenova/isnet-general-use';

let remover: Awaited<ReturnType<typeof pipeline>> | undefined;

/***
 * Remove the background from an image using IS-Net (general use) and write the result as a PNG
 * with an alpha channel. Preserves transparency correctly even when the source image already
 * contains an alpha channel. The model is loaded lazily on the first call.
 *
 * @title Background removal model
 * Model: Xenova/isnet-general-use (IS-Net General Use), License: MIT.
 */
export async function removeBackgroundAsync(
  input: RemoveBackgroundInput,
): Promise<RemoveBackgroundResult> {
  remover ??= await pipeline('image-segmentation', BACKGROUND_REMOVAL_MODEL, { device: 'cpu' });
  const sourceSharp = sharp(input.input);
  const { width, height } = await sourceSharp.metadata();
  if (!width || !height) throw new Error('IMAGE_METADATA_UNAVAILABLE');
  const rawOutput = await (remover as (img: string) => Promise<unknown>)(input.input);
  const items = Array.isArray(rawOutput) ? rawOutput : [];
  const foreground = items.at(0) as
    | { mask: { data: ArrayBufferLike; width: number; height: number; channels: number } }
    | undefined;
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
  // Remove any existing alpha channel before applying the new foreground mask.
  await sharp(input.input)
    .removeAlpha()
    .joinChannel(maskAlpha, { raw: { width, height, channels: 1 } })
    .png()
    .toFile(input.output);
  return { output: input.output, width, height };
}

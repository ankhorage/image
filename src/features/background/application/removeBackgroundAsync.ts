import { pipeline } from '@huggingface/transformers';
import sharp from 'sharp';

import type { RemoveBackgroundInput, RemoveBackgroundResult } from '../../../types/background.js';

let remover: Awaited<ReturnType<typeof pipeline>> | undefined;

/***
 * Remove the background from an image using RMBG and write the result as a PNG with an alpha
 * channel. The model is loaded lazily on the first call.
 */
export async function removeBackgroundAsync(
  input: RemoveBackgroundInput,
): Promise<RemoveBackgroundResult> {
  remover ??= await pipeline('image-segmentation', 'briaai/RMBG-1.4', { device: 'cpu' });
  const { width, height } = await sharp(input.input).metadata();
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
  await sharp(input.input)
    .joinChannel(maskAlpha, { raw: { width, height, channels: 1 } })
    .png()
    .toFile(input.output);
  return { output: input.output, width, height };
}

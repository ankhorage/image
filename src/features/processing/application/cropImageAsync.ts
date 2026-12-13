import sharp from 'sharp';

import type { CropInput } from '../../../types/processing.js';

/*** Extract a pixel-aligned rectangle from a source image and write it to the output path. */
export async function cropImageAsync(input: CropInput): Promise<void> {
  await sharp(input.input)
    .extract({ left: input.x, top: input.y, width: input.width, height: input.height })
    .toFile(input.output);
}

import sharp from 'sharp';

import type { ResizeInput } from '../../../types/processing.js';

/*** Resize an image to the requested dimensions, using the named fit strategy when both axes are given. */
export async function resizeImageAsync(input: ResizeInput): Promise<void> {
  await sharp(input.input)
    .resize({
      width: input.width,
      height: input.height,
      fit: input.fit,
      withoutEnlargement: input.withoutEnlargement,
    })
    .toFile(input.output);
}

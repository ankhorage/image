import sharp from 'sharp';

import type { TrimInput } from '../../../types/processing.js';

/*** Remove solid-color borders from all edges of an image, writing the trimmed result to the output path. */
export async function trimImageAsync(input: TrimInput): Promise<void> {
  await sharp(input.input).trim().toFile(input.output);
}

import sharp from 'sharp';

import type { ConvertInput } from '../../../types/processing.js';

/*** Re-encode an image into the requested output format, applying optional quality settings. */
export async function convertImageAsync(input: ConvertInput): Promise<void> {
  const format = input.format === 'jpg' ? 'jpeg' : input.format;
  await sharp(input.input)
    .toFormat(format, {
      quality: input.quality,
    })
    .toFile(input.output);
}

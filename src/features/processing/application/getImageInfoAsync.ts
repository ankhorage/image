import sharp from 'sharp';

import type { ImageInfo } from '../../../types/processing.js';

/*** Read image metadata without decoding pixel data, returning dimensions, format, and channel details. */
export async function getImageInfoAsync(input: string): Promise<ImageInfo> {
  const meta = await sharp(input).metadata();
  const { width, height, format, channels, size, hasAlpha, density, ...rest } = meta;
  return {
    width,
    height,
    format,
    channels,
    size,
    hasAlpha,
    density,
    metadata: rest,
  };
}

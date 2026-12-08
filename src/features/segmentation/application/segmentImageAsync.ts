import { pipeline } from '@huggingface/transformers';
import sharp from 'sharp';

import type { SegmentImageInput, SegmentImageResult } from '../../../types/segmentation.js';

let segmenter: Awaited<ReturnType<typeof pipeline>> | undefined;

/***
 * Run semantic image segmentation on a file and return per-segment masks, labels, and bounding
 * boxes. The model is loaded lazily on the first call; output masks are written as PNG buffers.
 */
export async function segmentImageAsync(input: SegmentImageInput): Promise<SegmentImageResult> {
  segmenter ??= await pipeline('image-segmentation', 'Xenova/segformer-b2-clothes');
  const { width, height } = await sharp(input.input).metadata();
  const rawOutput = await (segmenter as (img: string) => Promise<unknown>)(input.input);
  const items = Array.isArray(rawOutput) ? rawOutput : [];
  const segments = await Promise.all(
    items.map(
      async (item: {
        label: string;
        score: number;
        mask: { data: ArrayBufferLike; width: number; height: number; channels: number };
      }) => {
        const { label, score, mask } = item;
        const maskBuffer = await sharp(Buffer.from(mask.data), {
          raw: { width: mask.width, height: mask.height, channels: mask.channels as 1 | 2 | 3 | 4 },
        })
          .png()
          .toBuffer();
        const xs = [];
        const ys = [];
        const data = Buffer.from(mask.data);
        for (let y = 0; y < mask.height; y++) {
          for (let x = 0; x < mask.width; x++) {
            if (data[y * mask.width + x] > 0) {
              xs.push(x);
              ys.push(y);
            }
          }
        }
        const minX = xs.length > 0 ? Math.min(...xs) : 0;
        const minY = ys.length > 0 ? Math.min(...ys) : 0;
        const maxX = xs.length > 0 ? Math.max(...xs) : mask.width;
        const maxY = ys.length > 0 ? Math.max(...ys) : mask.height;
        return {
          label,
          score,
          bounds: { x: minX, y: minY, width: maxX - minX, height: maxY - minY },
          mask: maskBuffer,
          maskWidth: mask.width,
          maskHeight: mask.height,
        };
      },
    ),
  );
  return { segments, imageWidth: width, imageHeight: height };
}

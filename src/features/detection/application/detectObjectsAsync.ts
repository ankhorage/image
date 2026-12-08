import { pipeline } from '@huggingface/transformers';
import sharp from 'sharp';

import type { DetectObjectsInput, DetectObjectsResult } from '../../../types/detection.js';

let detector: Awaited<ReturnType<typeof pipeline>> | undefined;

/***
 * Run zero-shot object detection on an image file, returning bounding boxes and confidence scores
 * for each of the requested label candidates. The model is loaded lazily on the first call.
 */
export async function detectObjectsAsync(input: DetectObjectsInput): Promise<DetectObjectsResult> {
  detector ??= await pipeline('zero-shot-object-detection', 'Xenova/owlvit-base-patch32');
  const { width, height } = await sharp(input.input).metadata();
  const rawOutput = await (
    detector as (img: string, opts: { candidate_labels: string[] }) => Promise<unknown>
  )(input.input, { candidate_labels: [...input.labels] });
  const items = Array.isArray(rawOutput) ? rawOutput : [];
  return {
    objects: items.map(
      (item: {
        label: string;
        score: number;
        box: { xmin: number; ymin: number; xmax: number; ymax: number };
      }) => ({
        label: item.label,
        score: item.score,
        bounds: {
          x: Math.round(item.box.xmin),
          y: Math.round(item.box.ymin),
          width: Math.round(item.box.xmax - item.box.xmin),
          height: Math.round(item.box.ymax - item.box.ymin),
        },
      }),
    ),
    imageWidth: width,
    imageHeight: height,
  };
}

import { pipeline } from '@huggingface/transformers';

import type { DetectObjectsInput, DetectObjectsResult } from '../../../types/detection.js';
import { loadSharpAsync } from '../../../utils/loadSharpAsync.js';

let detector: Awaited<ReturnType<typeof pipeline>> | undefined;

/***
 * Run zero-shot object detection on an image file, returning bounding boxes and confidence scores
 * for each of the requested label candidates. The model is loaded lazily on the first call.
 * Bounding boxes are returned in the original image's pixel coordinates.
 */
export async function detectObjectsAsync(input: DetectObjectsInput): Promise<DetectObjectsResult> {
  const sharp = await loadSharpAsync();
  detector ??= await pipeline('zero-shot-object-detection', 'Xenova/owlvit-base-patch32');
  const { width, height } = await sharp(input.input).metadata();
  if (!width || !height) throw new Error('IMAGE_METADATA_UNAVAILABLE');
  // candidate_labels is the second positional argument per the Transformers.js pipeline contract.
  const rawOutput = await (
    detector as (img: string, labels: readonly string[]) => Promise<unknown>
  )(input.input, [...input.labels]);
  const items = Array.isArray(rawOutput) ? rawOutput : [];
  return {
    objects: items.map(
      (item: {
        box: { xmax: number; xmin: number; ymax: number; ymin: number };
        label: string;
        score: number;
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

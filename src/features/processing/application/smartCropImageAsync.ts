import sharp from 'sharp';

import type { ContentAwareCropInput, ContentAwareCropResult } from '../../../types/processing.js';
import { selectSmartCrop } from '../domain/selectSmartCrop.js';

/***
 * Combine zero-shot object detection and OCR to select the optimal crop region for the main
 * subject, then apply it. Reports the selection outcome and retained external text area.
 */
export async function smartCropImageAsync(
  input: ContentAwareCropInput,
): Promise<ContentAwareCropResult> {
  const { detectObjectsAsync } = await import('../../detection/application/detectObjectsAsync.js');
  const { recognizeTextAsync } = await import('../../ocr/application/recognizeTextAsync.js');

  const labels = input.labels ?? ['product', 'object', 'item'];
  const detection = await detectObjectsAsync({ input: input.input, labels });
  const { imageWidth, imageHeight } = detection;

  const ocrResult =
    input.exclude === 'external-text' ? await recognizeTextAsync({ input: input.input }) : null;

  const topObject = detection.objects
    .slice()
    .sort((a, b) => b.score - a.score)
    .at(0);

  const selection = selectSmartCrop({
    imageWidth,
    imageHeight,
    subject: topObject?.bounds,
    textBounds: ocrResult?.words.map((w) => w.bounds) ?? [],
    ratio: input.ratio ?? 1,
  });

  if (selection.status !== 'selected') {
    return {
      output: input.output,
      bounds: { x: 0, y: 0, width: imageWidth, height: imageHeight },
      subject: topObject?.bounds,
      status: 'uncertain',
      reason: selection.reason,
    };
  }

  await sharp(input.input)
    .extract({
      left: selection.bounds.x,
      top: selection.bounds.y,
      width: selection.bounds.width,
      height: selection.bounds.height,
    })
    .toFile(input.output);

  return {
    output: input.output,
    bounds: selection.bounds,
    subject: topObject?.bounds,
    retainedExternalTextArea: selection.retainedExternalTextArea,
    status: 'selected',
  };
}

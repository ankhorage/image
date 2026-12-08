import sharp from 'sharp';

import type {
  ContentAwareCropInput,
  ContentAwareCropResult,
  ImageRectangle,
} from '../../../types/processing.js';
import { selectSmartCrop } from '../domain/selectSmartCrop.js';

/***
 * Combine zero-shot object detection and OCR to select the optimal crop region for the main
 * subject, then apply it. When --exclude external-text is requested, OCR results are classified
 * using the detected subject bounds: words overlapping the subject are treated as product
 * lettering; words outside the subject are treated as external text. Reports the selection
 * outcome and retained external text area.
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

  const subjectBounds = topObject?.bounds;

  // Classify OCR words as product lettering or external text using the detected subject bounds.
  // Words overlapping the subject are product text; words outside are external text.
  // When no subject is detected, productTextBounds is omitted and all intersecting text is
  // treated as product text (conservative fallback).
  const productTextBounds =
    ocrResult && subjectBounds ? classifyProductText(ocrResult.words, subjectBounds) : undefined;

  const selection = selectSmartCrop({
    imageWidth,
    imageHeight,
    subject: subjectBounds,
    textBounds: ocrResult?.words.map((w) => w.bounds) ?? [],
    productTextBounds,
    ratio: input.ratio ?? 1,
  });

  if (selection.status !== 'selected') {
    return {
      output: input.output,
      bounds: { x: 0, y: 0, width: imageWidth, height: imageHeight },
      subject: subjectBounds,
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
    subject: subjectBounds,
    retainedExternalTextArea: selection.retainedExternalTextArea,
    status: 'selected',
  };
}

/*** Filter OCR words whose bounds overlap the subject and return their rectangles. */
function classifyProductText(
  words: readonly { bounds: ImageRectangle }[],
  subject: ImageRectangle,
): readonly ImageRectangle[] {
  return words.filter((w) => boundsIntersect(w.bounds, subject)).map((w) => w.bounds);
}

/*** Test whether two rectangles overlap (share at least one pixel). */
function boundsIntersect(a: ImageRectangle, b: ImageRectangle): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

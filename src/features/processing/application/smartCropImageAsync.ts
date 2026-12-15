import type { OcrResult } from '../../../types/ocr.js';
import type {
  ContentAwareCropInput,
  ContentAwareCropResult,
  ImageRectangle,
} from '../../../types/processing.js';
import { loadSharpAsync } from '../../../utils/loadSharpAsync.js';
import {
  boundsIntersect,
  classifyProductText,
  selectSubjectMask,
  type SubjectMask,
} from '../domain/classifyProductText.js';
import { selectSmartCrop } from '../domain/selectSmartCrop.js';

/***
 * Combine zero-shot object detection and OCR to select the optimal crop region for the main
 * subject, then apply it. When --exclude external-text is requested, OCR results are classified
 * with recognition evidence: words that are confidently recognized and lie on the detected
 * subject's segmentation mask are product lettering; words outside the subject are external text;
 * words intersecting the subject without that evidence make the selection uncertain. Reports the selection
 * outcome and retained external text area.
 */
export async function smartCropImageAsync(
  input: ContentAwareCropInput,
): Promise<ContentAwareCropResult> {
  const sharp = await loadSharpAsync();
  const { detectObjectsAsync } = await import('../../detection/application/detectObjectsAsync.js');
  const { recognizeTextAsync } = await import('../../ocr/application/recognizeTextAsync.js');

  const labels = input.labels ?? ['product', 'object', 'item'];
  const detection = await detectObjectsAsync({ input: input.input, labels });
  const { imageWidth, imageHeight } = detection;

  const ocrResult =
    input.exclude === 'external-text' ? await recognizeTextAsync({ input: input.input }) : null;

  const subjectBounds = [...detection.objects].sort((a, b) => b.score - a.score).at(0)?.bounds;

  const productTextBounds =
    ocrResult && subjectBounds
      ? await classifyProductTextAsync(input.input, ocrResult, subjectBounds, detection)
      : undefined;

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

/*** Decode segmentation masks into single-channel grayscale pixel data. */
async function decodeMasks(segments: readonly { mask: Buffer }[]): Promise<readonly SubjectMask[]> {
  const sharp = await loadSharpAsync();
  return Promise.all(
    segments.map(async ({ mask }) => {
      const { data, info } = await sharp(mask)
        .greyscale()
        .raw()
        .toBuffer({ resolveWithObject: true });
      return { width: info.width, height: info.height, data: new Uint8Array(data) };
    }),
  );
}

/***
 * Classify OCR words that intersect the subject. Product lettering needs recognition evidence: a
 * word counts only when it is confidently recognized and lies on the subject's segmentation mask.
 * Intersecting words without that evidence stay unclassified, so the crop selection reports
 * `ambiguous-text`. Segmentation only runs when a word intersects the subject.
 */
async function classifyProductTextAsync(
  input: string,
  ocr: OcrResult,
  subject: ImageRectangle,
  { imageWidth, imageHeight }: { imageHeight: number; imageWidth: number },
): Promise<readonly ImageRectangle[]> {
  if (!ocr.words.some((w) => boundsIntersect(w.bounds, subject))) return [];
  const { segmentImageAsync } = await import('../../segmentation/application/segmentImageAsync.js');
  const { segments } = await segmentImageAsync({ input });
  const mask = selectSubjectMask(await decodeMasks(segments), subject, imageWidth, imageHeight);
  return classifyProductText(ocr.words, subject, mask, imageWidth, imageHeight);
}

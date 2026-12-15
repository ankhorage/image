import type { ImageRectangle } from '../../../types/processing.js';

/** Minimum OCR confidence (0-100) for a word to be trusted as product lettering. */
const MIN_WORD_CONFIDENCE = 60;
/** Minimum share of a word's pixels that must lie on the subject mask. */
const MIN_WORD_MASK_COVERAGE = 0.8;
/** Minimum mask-to-subject-box IoU for a segment to be accepted as the detected subject. */
const MIN_SUBJECT_IOU = 0.5;

/** Single-channel foreground mask; values above 127 are foreground. */
export interface SubjectMask {
  readonly data: Uint8Array;
  readonly height: number;
  readonly width: number;
}

export interface RecognizedWord {
  readonly bounds: ImageRectangle;
  readonly confidence: number;
}

/***
 * Pick the segmentation mask that best matches the detected subject box, measured by the
 * intersection-over-union between the mask's foreground pixels and the box. Returns undefined
 * when no mask matches reliably.
 */
export function selectSubjectMask(
  masks: readonly SubjectMask[],
  subject: ImageRectangle,
  imageWidth: number,
  imageHeight: number,
): SubjectMask | undefined {
  const scored = masks.map((mask) => ({
    mask,
    iou: subjectIou(mask, subject, imageWidth, imageHeight),
  }));
  const best = scored.sort((a, b) => b.iou - a.iou).at(0);
  return best && best.iou >= MIN_SUBJECT_IOU ? best.mask : undefined;
}

/***
 * Return the bounds of OCR words that are verifiably lettering on the product: words that
 * intersect the subject box, were recognized with sufficient confidence, and lie on the
 * subject's segmentation mask. Words that intersect the box without that evidence are left
 * unclassified so the crop selection reports `ambiguous-text` instead of guessing.
 */
export function classifyProductText(
  words: readonly RecognizedWord[],
  subject: ImageRectangle,
  mask: SubjectMask | undefined,
  imageWidth: number,
  imageHeight: number,
): readonly ImageRectangle[] {
  if (!mask) return [];
  return words
    .filter(
      (word) =>
        boundsIntersect(word.bounds, subject) &&
        word.confidence >= MIN_WORD_CONFIDENCE &&
        maskCoverage(mask, word.bounds, imageWidth, imageHeight) >= MIN_WORD_MASK_COVERAGE,
    )
    .map((word) => word.bounds);
}

/*** Test whether two rectangles overlap (share at least one pixel). */
export function boundsIntersect(a: ImageRectangle, b: ImageRectangle): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

/*** Convert an image-space rectangle to integer mask-space pixel ranges. */
function toMaskRange(
  mask: SubjectMask,
  bounds: ImageRectangle,
  imageWidth: number,
  imageHeight: number,
): { x0: number; x1: number; y0: number; y1: number } {
  const sx = mask.width / imageWidth;
  const sy = mask.height / imageHeight;
  return {
    x0: Math.max(0, Math.floor(bounds.x * sx)),
    x1: Math.min(
      mask.width,
      Math.max(Math.ceil((bounds.x + bounds.width) * sx), Math.floor(bounds.x * sx) + 1),
    ),
    y0: Math.max(0, Math.floor(bounds.y * sy)),
    y1: Math.min(
      mask.height,
      Math.max(Math.ceil((bounds.y + bounds.height) * sy), Math.floor(bounds.y * sy) + 1),
    ),
  };
}

/*** Count foreground mask pixels inside an image-space rectangle and the pixels it spans. */
function countForeground(
  mask: SubjectMask,
  bounds: ImageRectangle,
  imageWidth: number,
  imageHeight: number,
): { foreground: number; total: number } {
  const { x0, x1, y0, y1 } = toMaskRange(mask, bounds, imageWidth, imageHeight);
  const rows = Array.from({ length: Math.max(0, y1 - y0) }, (_, i) => y0 + i);
  const foreground = rows.reduce((sum, y) => {
    const row = mask.data.subarray(y * mask.width + x0, y * mask.width + Math.max(x0, x1));
    return sum + row.filter((value) => value > 127).length;
  }, 0);
  return { foreground, total: rows.length * Math.max(0, x1 - x0) };
}

/*** Share of a rectangle's pixels that lie on the foreground mask. */
function maskCoverage(
  mask: SubjectMask,
  bounds: ImageRectangle,
  imageWidth: number,
  imageHeight: number,
): number {
  const { foreground, total } = countForeground(mask, bounds, imageWidth, imageHeight);
  return total === 0 ? 0 : foreground / total;
}

/*** Intersection-over-union between a mask's foreground pixels and the subject box. */
function subjectIou(
  mask: SubjectMask,
  subject: ImageRectangle,
  imageWidth: number,
  imageHeight: number,
): number {
  const inside = countForeground(mask, subject, imageWidth, imageHeight);
  const maskTotal = mask.data.filter((value) => value > 127).length;
  const union = maskTotal + inside.total - inside.foreground;
  return union === 0 ? 0 : inside.foreground / union;
}

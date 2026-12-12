import type {
  ImageRectangle,
  SmartCropInput,
  SmartCropSelection,
} from '../../../types/processing.js';

/***
 * Select a pixel-aligned crop around a detected subject, preserving product lettering and
 * minimizing retained external text. Respects the requested aspect ratio, using an exact
 * integer solution for rational ratios and an appropriate pixel approximation for irrational
 * ones such as the golden ratio. The search is constrained to the available image dimensions so
 * that a valid compact crop is preferred over reporting uncertainty. Reports uncertainty rather
 * than cutting the subject when reliable automatic selection is not possible.
 */
export function selectSmartCrop(input: SmartCropInput): SmartCropSelection {
  const ratio = input.ratio === 'golden' ? (1 + Math.sqrt(5)) / 2 : input.ratio;
  if (!input.subject) {
    return { status: 'uncertain', reason: 'missing-subject' };
  }
  if (!isValidInput(input, ratio, input.subject)) {
    return { status: 'uncertain', reason: 'invalid-geometry' };
  }
  const { subject } = input;
  const { productText, ambiguous } = classifySubjectText(input, subject);
  if (ambiguous) {
    return { status: 'uncertain', reason: 'ambiguous-text' };
  }
  const externalText = input.textBounds.filter((text) => overlapArea(text, subject) === 0);
  const protectedBounds = productText.reduce(enclose, subject);
  const dimensions = fitCropDimensions(
    protectedBounds.width,
    protectedBounds.height,
    ratio,
    input.imageWidth,
    input.imageHeight,
  );
  if (!dimensions) {
    return { status: 'uncertain', reason: 'aspect-ratio-impossible' };
  }
  const [width, height] = dimensions;
  const candidates = createCandidates(input, protectedBounds, externalText, width, height);
  const best = pickBestCandidate(candidates, externalText, width, height, subject);
  return best
    ? {
        status: 'selected',
        bounds: best.bounds,
        retainedExternalTextArea: best.retainedExternalTextArea,
      }
    : { status: 'uncertain', reason: 'aspect-ratio-impossible' };
}

/*** Score and sort candidates by retained external text area then centroid distance; return the best. */
function pickBestCandidate(
  candidates: readonly ImageRectangle[],
  externalText: readonly ImageRectangle[],
  width: number,
  height: number,
  subject: ImageRectangle,
): { bounds: ImageRectangle; retainedExternalTextArea: number } | undefined {
  return candidates
    .map((bounds) => ({
      bounds,
      retainedExternalTextArea: externalText.reduce(
        (sum, text) => sum + overlapArea(bounds, text),
        0,
      ),
      distance:
        Math.abs(bounds.x + width / 2 - subject.x - subject.width / 2) +
        Math.abs(bounds.y + height / 2 - subject.y - subject.height / 2),
    }))
    .sort(
      (left, right) =>
        left.retainedExternalTextArea - right.retainedExternalTextArea ||
        left.distance - right.distance,
    )
    .at(0);
}

/*** Classify text intersecting the subject as product text, flagging ambiguity when a classification list is provided. */
function classifySubjectText(
  input: SmartCropInput,
  subject: ImageRectangle,
): { productText: readonly ImageRectangle[]; ambiguous: boolean } {
  const pts = input.productTextBounds;
  const productText = pts
    ? input.textBounds.filter(
        (text) => overlapArea(text, subject) > 0 && pts.some((pt) => overlapArea(pt, text) > 0),
      )
    : input.textBounds.filter((text) => overlapArea(text, subject) > 0);
  const ambiguous =
    pts !== undefined &&
    input.textBounds.some(
      (text) => overlapArea(text, subject) > 0 && !pts.some((pt) => overlapArea(pt, text) > 0),
    );
  return { productText, ambiguous };
}

/***
 * Find minimum-area integer pixel dimensions containing the protected bounds at the requested
 * aspect ratio, constrained to the available image size. Scans candidate heights to find the
 * exact solution for rational ratios and the closest pixel approximation for irrational ones
 * such as the golden ratio. Returns null when no valid dimensions fit within the image.
 */
function fitCropDimensions(
  minWidth: number,
  minHeight: number,
  ratio: number,
  maxWidth: number,
  maxHeight: number,
): [number, number] | null {
  let bestW: number | undefined;
  let bestH: number | undefined;
  let bestError = Infinity;
  // Search up to a reasonable upper bound to find exact rational solutions, capped at the image.
  const searchLimit = Math.min(
    maxHeight,
    Math.max(minHeight, Math.ceil(minWidth / ratio)) + minHeight,
  );
  for (let h = minHeight; h <= searchLimit; h++) {
    const w = Math.round(h * ratio);
    if (w < minWidth || w > maxWidth) continue;
    const error = Math.abs(w / h - ratio);
    if (error < bestError) {
      bestError = error;
      bestW = w;
      bestH = h;
      if (error < 1e-10) break;
    }
  }
  if (bestW === undefined || bestH === undefined) return null;
  return [bestW, bestH];
}

/*** Validate pixel geometry against the source image and requested ratio. */
function isValidInput(input: SmartCropInput, ratio: number, subject: ImageRectangle): boolean {
  return (
    Number.isSafeInteger(input.imageWidth) &&
    Number.isSafeInteger(input.imageHeight) &&
    input.imageWidth > 0 &&
    input.imageHeight > 0 &&
    Number.isFinite(ratio) &&
    ratio > 0 &&
    [subject, ...input.textBounds, ...(input.productTextBounds ?? [])].every(
      (bounds) =>
        [bounds.x, bounds.y, bounds.width, bounds.height].every(Number.isSafeInteger) &&
        bounds.x >= 0 &&
        bounds.y >= 0 &&
        bounds.width > 0 &&
        bounds.height > 0 &&
        bounds.x + bounds.width <= input.imageWidth &&
        bounds.y + bounds.height <= input.imageHeight,
    )
  );
}

/*** Measure the area of text retained by a prospective crop or subject rectangle. */
function overlapArea(left: ImageRectangle, right: ImageRectangle): number {
  return (
    Math.max(0, Math.min(left.x + left.width, right.x + right.width) - Math.max(left.x, right.x)) *
    Math.max(0, Math.min(left.y + left.height, right.y + right.height) - Math.max(left.y, right.y))
  );
}

/*** Protect the whole extent of a text observation that intersects the subject. */
function enclose(left: ImageRectangle, right: ImageRectangle): ImageRectangle {
  const x = Math.min(left.x, right.x);
  const y = Math.min(left.y, right.y);
  return {
    x,
    y,
    width: Math.max(left.x + left.width, right.x + right.width) - x,
    height: Math.max(left.y + left.height, right.y + right.height) - y,
  };
}

/*** Enumerate valid crop origins at text-overlap breakpoints and the centered position. */
function createCandidates(
  input: SmartCropInput,
  bounds: ImageRectangle,
  text: readonly ImageRectangle[],
  width: number,
  height: number,
): readonly ImageRectangle[] {
  const xs = cropOrigins(
    bounds.x,
    bounds.width,
    width,
    input.imageWidth,
    text.flatMap((item) => [item.x, item.x + item.width]),
  );
  const ys = cropOrigins(
    bounds.y,
    bounds.height,
    height,
    input.imageHeight,
    text.flatMap((item) => [item.y, item.y + item.height]),
  );
  return xs.flatMap((x) => ys.map((y) => ({ x, y, width, height })));
}

/*** Constrain candidate crop origins to the source bounds and required subject extent. */
function cropOrigins(
  start: number,
  extent: number,
  cropExtent: number,
  imageExtent: number,
  textEdges: readonly number[],
): readonly number[] {
  const minimum = Math.max(0, start + extent - cropExtent);
  const maximum = Math.min(start, imageExtent - cropExtent);
  const center = Math.round(start + (extent - cropExtent) / 2);
  return [
    ...new Set(
      [minimum, maximum, center, ...textEdges, ...textEdges.map((edge) => edge - cropExtent)].map(
        (origin) => Math.max(minimum, Math.min(maximum, origin)),
      ),
    ),
  ];
}

import type {
  ImageRectangle,
  SmartCropInput,
  SmartCropSelection,
} from '../../../types/processing.js';

/***
 * Select a pixel-aligned crop around a detected subject, preserving intersecting text and
 * minimizing retained external text. Report uncertainty rather than cutting the subject.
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
  const protectedBounds = input.textBounds
    .filter((text) => overlapArea(text, subject) > 0)
    .reduce(enclose, subject);
  const externalText = input.textBounds.filter((text) => overlapArea(text, subject) === 0);
  const width = Math.max(protectedBounds.width, Math.round(protectedBounds.height * ratio));
  const height = Math.max(protectedBounds.height, Math.round(protectedBounds.width / ratio));
  if (width > input.imageWidth || height > input.imageHeight) {
    return { status: 'uncertain', reason: 'aspect-ratio-impossible' };
  }

  const candidates = createCandidates(input, protectedBounds, externalText, width, height);
  const best = candidates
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
  return best
    ? {
        status: 'selected',
        bounds: best.bounds,
        retainedExternalTextArea: best.retainedExternalTextArea,
      }
    : { status: 'uncertain', reason: 'aspect-ratio-impossible' };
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
    [subject, ...input.textBounds].every(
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

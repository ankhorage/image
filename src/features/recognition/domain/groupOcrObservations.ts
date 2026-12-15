import type { OcrTextObservation } from '../../../types/recognition.js';
import { unionRectangles } from '../utils/unionRectangles.js';
import { verticalRectangleGap } from '../utils/verticalRectangleGap.js';

const MIN_LINE_HEIGHT_RATIO = 0.55;
const MAX_VERTICAL_GAP_FACTOR = 1.1;
const MIN_HORIZONTAL_OVERLAP = 0.2;
const MAX_CENTER_OFFSET_FACTOR = 0.2;

/*** Group geometrically adjacent OCR lines into stable text-block observations. */
export function groupOcrObservations(
  observations: readonly OcrTextObservation[],
): readonly OcrTextObservation[] {
  const bounded = observations.filter(hasBounds).sort(compareObservations);
  const remaining = new Set(bounded.map((_observation, index) => index));
  const groups: OcrTextObservation[][] = [];
  while (remaining.size > 0) {
    const first = remaining.values().next().value;
    if (first === undefined) break;
    groups.push(collectConnectedObservations(bounded, first, remaining));
  }
  return groups.map(createGroupedObservation).sort(compareObservations);
}

/*** Collect one connected multiline block and remove it from the pending indexes. */
function collectConnectedObservations(
  observations: readonly OcrTextObservation[],
  first: number,
  remaining: Set<number>,
): OcrTextObservation[] {
  const pending = [first];
  const connected: OcrTextObservation[] = [];
  remaining.delete(first);
  while (pending.length > 0) {
    const currentIndex = pending.pop();
    const current = currentIndex === undefined ? undefined : observations.at(currentIndex);
    if (current === undefined) continue;
    connected.push(current);
    for (const candidateIndex of [...remaining]) {
      const candidate = observations.at(candidateIndex);
      if (candidate === undefined || !sharesTextBlock(current, candidate)) continue;
      remaining.delete(candidateIndex);
      pending.push(candidateIndex);
    }
  }
  return connected.sort(compareObservations);
}

/*** Determine whether two OCR lines have geometry consistent with one text block. */
function sharesTextBlock(left: OcrTextObservation, right: OcrTextObservation): boolean {
  if (!left.bounds || !right.bounds) return false;
  const minHeight = Math.max(1, Math.min(left.bounds.height, right.bounds.height));
  const maxHeight = Math.max(left.bounds.height, right.bounds.height);
  const similarHeight = minHeight / Math.max(1, maxHeight) >= MIN_LINE_HEIGHT_RATIO;
  const closeVertically =
    verticalRectangleGap(left.bounds, right.bounds) <= minHeight * MAX_VERTICAL_GAP_FACTOR;
  const aligned =
    horizontalOverlapRatio(left, right) >= MIN_HORIZONTAL_OVERLAP ||
    horizontalCenterOffset(left, right) <=
      Math.max(left.bounds.width, right.bounds.width) * MAX_CENTER_OFFSET_FACTOR;
  return similarHeight && closeVertically && aligned;
}

/*** Merge one ordered observation group while preserving its weakest known confidence. */
function createGroupedObservation(observations: readonly OcrTextObservation[]): OcrTextObservation {
  const bounds = observations.reduce<OcrTextObservation['bounds']>(
    (combined, observation) =>
      combined && observation.bounds
        ? unionRectangles(combined, observation.bounds)
        : (combined ?? observation.bounds),
    undefined,
  );
  if (!bounds) throw new Error('Cannot group OCR observations without bounds.');
  const confidences = observations.flatMap((observation) =>
    observation.confidence === undefined ? [] : [observation.confidence],
  );
  return {
    ...(confidences.length > 0 ? { confidence: Math.min(...confidences) } : {}),
    bounds,
    text: observations
      .map((observation) => observation.text.trim())
      .filter(Boolean)
      .join(' '),
  };
}

/*** Narrow one OCR observation to the bounded form required for visual evidence. */
function hasBounds(observation: OcrTextObservation): observation is OcrTextObservation & {
  readonly bounds: NonNullable<OcrTextObservation['bounds']>;
} {
  return Boolean(observation.bounds) && Boolean(observation.text.trim());
}

/*** Compare OCR observations by screen position for deterministic grouping and text order. */
function compareObservations(left: OcrTextObservation, right: OcrTextObservation): number {
  if (!left.bounds || !right.bounds) return 0;
  return left.bounds.y - right.bounds.y || left.bounds.x - right.bounds.x;
}

/*** Return normalized horizontal overlap relative to the narrower OCR rectangle. */
function horizontalOverlapRatio(left: OcrTextObservation, right: OcrTextObservation): number {
  if (!left.bounds || !right.bounds) return 0;
  const overlap = Math.max(
    0,
    Math.min(left.bounds.x + left.bounds.width, right.bounds.x + right.bounds.width) -
      Math.max(left.bounds.x, right.bounds.x),
  );
  return overlap / Math.max(1, Math.min(left.bounds.width, right.bounds.width));
}

/*** Return the horizontal center distance between two OCR rectangles. */
function horizontalCenterOffset(left: OcrTextObservation, right: OcrTextObservation): number {
  if (!left.bounds || !right.bounds) return Infinity;
  return Math.abs(
    left.bounds.x + left.bounds.width / 2 - (right.bounds.x + right.bounds.width / 2),
  );
}

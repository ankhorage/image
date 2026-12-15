import type { ImageRectangle } from '../../../types/processing.js';

const DEFAULT_EPSILON = 3;

/*** Determine whether two rectangles represent the same boundary within pixel tolerance. */
export function rectanglesNearlyEqual(
  left: ImageRectangle,
  right: ImageRectangle,
  epsilon = DEFAULT_EPSILON,
): boolean {
  return (
    Math.abs(left.x - right.x) <= epsilon &&
    Math.abs(left.y - right.y) <= epsilon &&
    Math.abs(left.width - right.width) <= epsilon &&
    Math.abs(left.height - right.height) <= epsilon
  );
}

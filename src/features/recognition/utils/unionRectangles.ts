import type { ImageRectangle } from '../../../types/processing.js';

/*** Return the smallest rectangle containing both input rectangles. */
export function unionRectangles(left: ImageRectangle, right: ImageRectangle): ImageRectangle {
  const x = Math.min(left.x, right.x);
  const y = Math.min(left.y, right.y);
  return {
    height: Math.max(left.y + left.height, right.y + right.height) - y,
    width: Math.max(left.x + left.width, right.x + right.width) - x,
    x,
    y,
  };
}

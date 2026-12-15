import type { ImageRectangle } from '../../../types/processing.js';

/*** Return vertical separation between two rectangles, or zero when they overlap. */
export function verticalRectangleGap(left: ImageRectangle, right: ImageRectangle): number {
  if (left.y + left.height < right.y) return right.y - (left.y + left.height);
  if (right.y + right.height < left.y) return left.y - (right.y + right.height);
  return 0;
}

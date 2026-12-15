import type { ImageRectangle } from '../../../types/processing.js';

import { rectanglesNearlyEqual } from './rectanglesNearlyEqual.js';

const RECT_EPSILON = 3;

/*** Determine whether one rectangle strictly contains another within contour tolerance. */
export function strictlyContainsRectangle(parent: ImageRectangle, child: ImageRectangle): boolean {
  const contains =
    child.x >= parent.x &&
    child.y >= parent.y &&
    child.x + child.width <= parent.x + parent.width &&
    child.y + child.height <= parent.y + parent.height;
  return contains && !rectanglesNearlyEqual(parent, child, RECT_EPSILON);
}

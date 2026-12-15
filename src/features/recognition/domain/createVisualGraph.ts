import type {
  ContourRegion,
  VisualArrangement,
  VisualGraph,
  VisualGraphNode,
} from '../../../types/recognition.js';
import { rectanglesNearlyEqual } from '../utils/rectanglesNearlyEqual.js';

const RECT_EPSILON = 3;
const SIZE_SIMILARITY = 0.12;

/*** Build a deterministic containment and arrangement graph from contour regions. */
export function createVisualGraph(
  regions: readonly ContourRegion[],
  width: number,
  height: number,
): VisualGraph {
  const orderedRegions = [...regions].sort(compareRegions);
  const parentByIndex = orderedRegions.map((region, index) =>
    findParentIndex(orderedRegions, region, index),
  );
  const childrenByParent = new Map<number, number[]>();
  const rootIndexes: number[] = [];
  parentByIndex.forEach((parentIndex, index) => {
    if (parentIndex === -1) rootIndexes.push(index);
    else childrenByParent.set(parentIndex, [...(childrenByParent.get(parentIndex) ?? []), index]);
  });
  const rootChildren = rootIndexes.map((index) =>
    createVisualNode(orderedRegions, index, childrenByParent),
  );
  return {
    height,
    root: {
      arrangement: inferArrangement(rootChildren),
      bounds: { height, width, x: 0, y: 0 },
      children: rootChildren,
      id: 'image',
      repeated: hasRepeatedGeometry(rootChildren),
    },
    width,
  };
}

/*** Create one region node and its direct descendants in stable screen order. */
function createVisualNode(
  regions: readonly ContourRegion[],
  index: number,
  childrenByParent: ReadonlyMap<number, readonly number[]>,
): VisualGraphNode {
  const childIndexes = [...(childrenByParent.get(index) ?? [])].sort((left, right) =>
    compareRegions(getRegion(regions, left), getRegion(regions, right)),
  );
  const region = getRegion(regions, index);
  const children = childIndexes.map((childIndex) =>
    createVisualNode(regions, childIndex, childrenByParent),
  );
  return {
    arrangement: inferArrangement(children),
    bounds: region.bounds,
    children,
    id: `region-${String(index + 1).padStart(3, '0')}`,
    repeated: hasRepeatedGeometry(children),
  };
}

/*** Find the smallest contour region that strictly contains a child region. */
function findParentIndex(
  regions: readonly ContourRegion[],
  child: ContourRegion,
  childIndex: number,
): number {
  return regions.reduce((parentIndex, candidate, index) => {
    if (index === childIndex || !strictlyContains(candidate, child)) return parentIndex;
    if (parentIndex === -1 || area(candidate) < area(getRegion(regions, parentIndex))) return index;
    return parentIndex;
  }, -1);
}

/*** Read one graph region while preserving the invariant that generated indexes resolve. */
function getRegion(regions: readonly ContourRegion[], index: number): ContourRegion {
  const region = regions.at(index);
  if (region === undefined) throw new Error(`Missing visual region ${index}.`);
  return region;
}

/*** Infer the direct children's coarse horizontal, vertical, or grid arrangement. */
function inferArrangement(children: readonly VisualGraphNode[]): VisualArrangement {
  if (children.length < 2) return 'none';
  const centersX = children.map((child) => child.bounds.x + child.bounds.width / 2);
  const centersY = children.map((child) => child.bounds.y + child.bounds.height / 2);
  const averageWidth = average(children.map((child) => child.bounds.width));
  const averageHeight = average(children.map((child) => child.bounds.height));
  const horizontal = spread(centersY) <= Math.max(RECT_EPSILON, averageHeight * 0.35);
  const vertical = spread(centersX) <= Math.max(RECT_EPSILON, averageWidth * 0.35);
  if (children.length >= 4 && hasRepeatedGeometry(children) && !horizontal && !vertical)
    return 'grid';
  if (horizontal) return 'horizontal';
  if (vertical) return 'vertical';
  return 'none';
}

/*** Detect whether two children have approximately equal dimensions. */
function hasRepeatedGeometry(children: readonly VisualGraphNode[]): boolean {
  return children.some((left, index) =>
    children.slice(index + 1).some((right) => {
      const widthDelta =
        Math.abs(left.bounds.width - right.bounds.width) / Math.max(1, left.bounds.width);
      const heightDelta =
        Math.abs(left.bounds.height - right.bounds.height) / Math.max(1, left.bounds.height);
      return widthDelta <= SIZE_SIMILARITY && heightDelta <= SIZE_SIMILARITY;
    }),
  );
}

/*** Determine whether one region strictly contains another. */
function strictlyContains(parent: ContourRegion, child: ContourRegion): boolean {
  const parentBounds = parent.bounds;
  const childBounds = child.bounds;
  const contains =
    childBounds.x >= parentBounds.x &&
    childBounds.y >= parentBounds.y &&
    childBounds.x + childBounds.width <= parentBounds.x + parentBounds.width &&
    childBounds.y + childBounds.height <= parentBounds.y + parentBounds.height;
  return contains && !rectanglesNearlyEqual(parentBounds, childBounds);
}

/*** Compare regions by position and then area to make generated IDs stable. */
function compareRegions(left: ContourRegion, right: ContourRegion): number {
  return (
    left.bounds.y - right.bounds.y || left.bounds.x - right.bounds.x || area(left) - area(right)
  );
}

/*** Calculate a region's rectangular area. */
function area(region: ContourRegion): number {
  return region.bounds.width * region.bounds.height;
}

/*** Calculate the arithmetic mean of a numeric list. */
function average(values: readonly number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length);
}

/*** Calculate the spread of a numeric list. */
function spread(values: readonly number[]): number {
  return Math.max(...values) - Math.min(...values);
}

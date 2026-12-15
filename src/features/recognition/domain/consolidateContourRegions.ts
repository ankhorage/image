import type { ContourRegion } from '../../../types/recognition.js';
import { strictlyContainsRectangle } from '../utils/strictlyContainsRectangle.js';
import { unionRectangles } from '../utils/unionRectangles.js';
import { verticalRectangleGap } from '../utils/verticalRectangleGap.js';

const RECT_EPSILON = 3;
const MAX_FRAGMENT_AREA_RATIO = 0.015;
const MAX_FRAGMENT_HEIGHT_RATIO = 0.08;
const MIN_ROW_MEMBERS = 2;
const MIN_ROW_VERTICAL_OVERLAP = 0.25;
const MAX_ROW_CENTER_OFFSET_FACTOR = 0.55;
const MAX_ROW_HORIZONTAL_GAP_FACTOR = 3.25;
const MIN_BLOCK_HORIZONTAL_OVERLAP = 0.35;
const MAX_BLOCK_VERTICAL_GAP_FACTOR = 0.35;

interface IndexedContourRegion {
  readonly index: number;
  readonly region: ContourRegion;
}

interface ContourRegionGroup {
  readonly bounds: ContourRegion['bounds'];
  readonly members: readonly IndexedContourRegion[];
}

/*** Consolidate compatible top-level contour fragments into stable visual regions. */
export function consolidateContourRegions(
  regions: readonly ContourRegion[],
  width: number,
  height: number,
): readonly ContourRegion[] {
  const roots = findRootRegions(regions);
  const fragments = roots.filter((entry) => isFragment(entry.region, width, height));
  const rows = clusterItems(fragments, sharesVisualRow)
    .filter((members) => members.length >= MIN_ROW_MEMBERS)
    .map(createRegionGroup);
  const blocks = mergeAdjacentRows(rows);
  if (blocks.length === 0) return [...regions];

  const dropped = findDroppedIndexes(regions, blocks);
  return [
    ...regions.filter((_region, index) => !dropped.has(index)),
    ...blocks.map((block) => ({ bounds: block.bounds })),
  ];
}

/*** Return contour regions that are not strictly contained by another detected region. */
function findRootRegions(regions: readonly ContourRegion[]): readonly IndexedContourRegion[] {
  return regions.flatMap((region, index) =>
    regions.some(
      (candidate, candidateIndex) =>
        candidateIndex !== index && strictlyContains(candidate, region),
    )
      ? []
      : [{ index, region }],
  );
}

/*** Restrict consolidation to small visual fragments rather than complete controls or panels. */
function isFragment(region: ContourRegion, width: number, height: number): boolean {
  const screenArea = Math.max(1, width * height);
  return (
    (region.bounds.width * region.bounds.height) / screenArea <= MAX_FRAGMENT_AREA_RATIO &&
    region.bounds.height / Math.max(1, height) <= MAX_FRAGMENT_HEIGHT_RATIO
  );
}

/*** Determine whether two fragments plausibly belong to the same visual row. */
function sharesVisualRow(left: IndexedContourRegion, right: IndexedContourRegion): boolean {
  const maxHeight = Math.max(left.region.bounds.height, right.region.bounds.height);
  const aligned =
    verticalOverlapRatio(left.region, right.region) >= MIN_ROW_VERTICAL_OVERLAP ||
    centerOffsetY(left.region, right.region) <= maxHeight * MAX_ROW_CENTER_OFFSET_FACTOR;
  return (
    aligned && horizontalGap(left.region, right.region) <= maxHeight * MAX_ROW_HORIZONTAL_GAP_FACTOR
  );
}

/*** Merge adjacent fragment rows when their bounds form one tight multiline visual block. */
function mergeAdjacentRows(rows: readonly ContourRegionGroup[]): readonly ContourRegionGroup[] {
  return clusterItems(rows, sharesVisualBlock).map((cluster) =>
    createRegionGroup(cluster.flatMap((row) => row.members)),
  );
}

/*** Determine whether two consolidated rows plausibly form one multiline visual block. */
function sharesVisualBlock(left: ContourRegionGroup, right: ContourRegionGroup): boolean {
  const maxGap = Math.max(
    RECT_EPSILON + 1,
    Math.min(left.bounds.height, right.bounds.height) * MAX_BLOCK_VERTICAL_GAP_FACTOR,
  );
  return (
    horizontalOverlapRatio(left.bounds, right.bounds) >= MIN_BLOCK_HORIZONTAL_OVERLAP &&
    verticalRectangleGap(left.bounds, right.bounds) <= maxGap
  );
}

/*** Build one consolidated region group from indexed contour members. */
function createRegionGroup(members: readonly IndexedContourRegion[]): ContourRegionGroup {
  const bounds = members.reduce<ContourRegion['bounds'] | undefined>(
    (combined, member) =>
      combined ? unionRectangles(combined, member.region.bounds) : member.region.bounds,
    undefined,
  );
  if (!bounds) throw new Error('Cannot consolidate an empty contour-region group.');
  return { bounds, members };
}

/*** Return original contours represented by consolidated top-level fragment blocks. */
function findDroppedIndexes(
  regions: readonly ContourRegion[],
  blocks: readonly ContourRegionGroup[],
): ReadonlySet<number> {
  const dropped = new Set<number>();
  regions.forEach((region, index) => {
    if (
      blocks.some((block) =>
        block.members.some(
          (member) => member.index === index || strictlyContains(member.region, region),
        ),
      )
    ) {
      dropped.add(index);
    }
  });
  return dropped;
}

/*** Cluster values by the transitive closure of one symmetric compatibility relation. */
function clusterItems<T>(items: readonly T[], related: (left: T, right: T) => boolean): T[][] {
  const remaining = new Set(items.map((_item, index) => index));
  const clusters: T[][] = [];
  while (remaining.size > 0) {
    const first = remaining.values().next().value;
    if (first === undefined) break;
    const pending = [first];
    const indexes: number[] = [];
    remaining.delete(first);
    while (pending.length > 0) {
      const current = pending.pop();
      if (current === undefined) continue;
      const currentItem = items.at(current);
      if (currentItem === undefined) continue;
      indexes.push(current);
      for (const candidate of [...remaining]) {
        const candidateItem = items.at(candidate);
        if (candidateItem === undefined || !related(currentItem, candidateItem)) continue;
        remaining.delete(candidate);
        pending.push(candidate);
      }
    }
    clusters.push(indexes.map((index) => items.at(index)).filter(isDefined));
  }
  return clusters;
}

/*** Determine whether one region strictly contains another within contour tolerance. */
function strictlyContains(parent: ContourRegion, child: ContourRegion): boolean {
  return strictlyContainsRectangle(parent.bounds, child.bounds);
}

/*** Return normalized vertical overlap relative to the smaller rectangle height. */
function verticalOverlapRatio(left: ContourRegion, right: ContourRegion): number {
  const overlap = Math.max(
    0,
    Math.min(left.bounds.y + left.bounds.height, right.bounds.y + right.bounds.height) -
      Math.max(left.bounds.y, right.bounds.y),
  );
  return overlap / Math.max(1, Math.min(left.bounds.height, right.bounds.height));
}

/*** Return absolute vertical center distance between two rectangles. */
function centerOffsetY(left: ContourRegion, right: ContourRegion): number {
  return Math.abs(
    left.bounds.y + left.bounds.height / 2 - (right.bounds.y + right.bounds.height / 2),
  );
}

/*** Return horizontal separation between two rectangles, or zero when they overlap. */
function horizontalGap(left: ContourRegion, right: ContourRegion): number {
  if (left.bounds.x + left.bounds.width < right.bounds.x) {
    return right.bounds.x - (left.bounds.x + left.bounds.width);
  }
  if (right.bounds.x + right.bounds.width < left.bounds.x) {
    return left.bounds.x - (right.bounds.x + right.bounds.width);
  }
  return 0;
}

/*** Return normalized horizontal overlap relative to the smaller rectangle width. */
function horizontalOverlapRatio(
  left: ContourRegion['bounds'],
  right: ContourRegion['bounds'],
): number {
  const overlap = Math.max(
    0,
    Math.min(left.x + left.width, right.x + right.width) - Math.max(left.x, right.x),
  );
  return overlap / Math.max(1, Math.min(left.width, right.width));
}

/*** Narrow an optional indexed value after array access. */
function isDefined<T>(value: T | undefined): value is T {
  return value !== undefined;
}

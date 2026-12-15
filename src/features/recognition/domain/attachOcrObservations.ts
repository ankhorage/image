import type {
  OcrTextObservation,
  VisualGraph,
  VisualGraphNode,
} from '../../../types/recognition.js';

/*** Attach generic OCR text to the smallest visual region containing each observation center. */
export function attachOcrObservations(
  graph: VisualGraph,
  observations: readonly OcrTextObservation[],
): VisualGraph {
  const assignments = new Map<string, string[]>();
  observations.forEach((observation) => {
    const node = observation.bounds
      ? findSmallestContainingNode(graph.root, observation.bounds)
      : graph.root;
    assignments.set(node.id, [...(assignments.get(node.id) ?? []), observation.text.trim()]);
  });
  return { ...graph, root: applyAssignments(graph.root, assignments) };
}

/*** Apply collected text evidence immutably across one visual subtree. */
function applyAssignments(
  node: VisualGraphNode,
  assignments: ReadonlyMap<string, readonly string[]>,
): VisualGraphNode {
  const text = [node.text, ...(assignments.get(node.id) ?? [])]
    .filter((value): value is string => Boolean(value?.trim()))
    .join(' ')
    .trim();
  const children = node.children.map((child) => applyAssignments(child, assignments));
  return text ? { ...node, children, text } : { ...node, children };
}

/*** Locate the smallest node containing an OCR observation's center point. */
function findSmallestContainingNode(
  node: VisualGraphNode,
  bounds: NonNullable<OcrTextObservation['bounds']>,
): VisualGraphNode {
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + bounds.height / 2;
  const child = node.children.find((candidate) => containsPoint(candidate, x, y));
  return child ? findSmallestContainingNode(child, bounds) : node;
}

/*** Determine whether a visual node contains a point. */
function containsPoint(node: VisualGraphNode, x: number, y: number): boolean {
  return (
    x >= node.bounds.x &&
    y >= node.bounds.y &&
    x <= node.bounds.x + node.bounds.width &&
    y <= node.bounds.y + node.bounds.height
  );
}

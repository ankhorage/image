import type {
  RecoverRegionOcrInput,
  RecoverRegionOcrResult,
  VisualGraphNode,
} from '../../../types/recognition.js';
import { loadSharpAsync } from '../../../utils/loadSharpAsync.js';

const REGION_SCALE = 2;
const MIN_REGION_AREA_RATIO = 0.002;
const MAX_REGION_AREA_RATIO = 0.25;
const MIN_REGION_DIMENSION = 12;
const MIN_REGION_OCR_CONFIDENCE = 0.6;

/*** Recover text from meaningful textless regions with deterministic local OCR crops. */
export async function recoverRegionOcrObservationsAsync(
  input: RecoverRegionOcrInput,
): Promise<RecoverRegionOcrResult> {
  const candidates = collectRegionCandidates(input.graph);
  const observations = [] as RecoverRegionOcrResult['observations'][number][];
  const diagnostics = [] as RecoverRegionOcrResult['diagnostics'][number][];
  for (const candidate of candidates) {
    try {
      const crop = clampRect(candidate.bounds, input.graph.width, input.graph.height);
      const image = await createRegionOcrImageAsync(input.image, crop);
      const recognized = await input.ocr.recognizeAsync(image);
      observations.push(
        ...recognized
          .filter(isUsableRegionObservation)
          .map((observation) => translateRegionObservation(observation, crop)),
      );
    } catch (error) {
      diagnostics.push({
        kind: 'ocr',
        message: `Region OCR evidence was unavailable for ${candidate.id}: ${errorMessage(error)}`,
        nodeId: candidate.id,
      });
    }
  }
  return { diagnostics, observations };
}

/*** Collect leaf regions worth probing while avoiding text already owned by an ancestor. */
function collectRegionCandidates(
  input: RecoverRegionOcrInput['graph'],
): readonly VisualGraphNode[] {
  const screenArea = Math.max(1, input.width * input.height);
  const candidates = collectRegionCandidatesFromNode(input.root, screenArea, false);
  const textNodes = collectTextEvidenceNodes(input.root);
  return candidates.filter(
    (candidate) => !textNodes.some((textNode) => overlapsTextCenter(candidate, textNode)),
  );
}

/*** Traverse detected regions and return meaningful textless leaves in screen-tree order. */
function collectRegionCandidatesFromNode(
  node: VisualGraphNode,
  screenArea: number,
  ancestorHasText: boolean,
): readonly VisualGraphNode[] {
  const nodeHasText = node.id !== 'image' && Boolean(node.text?.trim());
  const blockedByText = ancestorHasText || nodeHasText;
  const descendants = node.children.flatMap((child) =>
    collectRegionCandidatesFromNode(child, screenArea, blockedByText),
  );
  if (descendants.length > 0) return descendants;
  const descendantHasText = node.children.some(hasTextEvidence);
  return !blockedByText && !descendantHasText && isMeaningfulDetectedRegion(node, screenArea)
    ? [node]
    : [];
}

/*** Detect existing OCR evidence anywhere in one visual subtree. */
function hasTextEvidence(node: VisualGraphNode): boolean {
  return Boolean(node.text?.trim()) || node.children.some(hasTextEvidence);
}

/*** Collect visual nodes that already own non-empty OCR evidence. */
function collectTextEvidenceNodes(node: VisualGraphNode): readonly VisualGraphNode[] {
  return [
    ...(node.id !== 'image' && node.text?.trim() ? [node] : []),
    ...node.children.flatMap(collectTextEvidenceNodes),
  ];
}

/*** Detect a candidate and text node whose centers overlap the other's visual bounds. */
function overlapsTextCenter(candidate: VisualGraphNode, textNode: VisualGraphNode): boolean {
  return containsRectCenter(candidate, textNode) || containsRectCenter(textNode, candidate);
}

/*** Determine whether one visual node contains another node's center. */
function containsRectCenter(container: VisualGraphNode, target: VisualGraphNode): boolean {
  const x = target.bounds.x + target.bounds.width / 2;
  const y = target.bounds.y + target.bounds.height / 2;
  return (
    x >= container.bounds.x &&
    x <= container.bounds.x + container.bounds.width &&
    y >= container.bounds.y &&
    y <= container.bounds.y + container.bounds.height
  );
}

/*** Restrict fallback OCR to substantial contour regions rather than noise or large imagery. */
function isMeaningfulDetectedRegion(node: VisualGraphNode, screenArea: number): boolean {
  const areaRatio = (node.bounds.width * node.bounds.height) / screenArea;
  return (
    node.id.startsWith('region-') &&
    node.bounds.width >= MIN_REGION_DIMENSION &&
    node.bounds.height >= MIN_REGION_DIMENSION &&
    areaRatio >= MIN_REGION_AREA_RATIO &&
    areaRatio <= MAX_REGION_AREA_RATIO
  );
}

/*** Crop, upscale, grayscale, and normalize one UI region before local OCR. */
async function createRegionOcrImageAsync(
  image: Uint8Array,
  crop: VisualGraphNode['bounds'],
): Promise<Uint8Array> {
  const sharp = await loadSharpAsync();
  const output = await sharp(Buffer.from(image))
    .extract({ left: crop.x, top: crop.y, width: crop.width, height: crop.height })
    .resize(crop.width * REGION_SCALE, crop.height * REGION_SCALE, {
      fit: 'fill',
      kernel: 'lanczos3',
    })
    .grayscale()
    .normalize()
    .png()
    .toBuffer();
  return Uint8Array.from(output);
}

/*** Keep non-empty local OCR evidence unless its known normalized confidence is too low. */
function isUsableRegionObservation(
  observation: RecoverRegionOcrResult['observations'][number],
): boolean {
  return (
    Boolean(observation.text.trim()) &&
    (observation.confidence === undefined || observation.confidence >= MIN_REGION_OCR_CONFIDENCE)
  );
}

/*** Translate one upscaled crop-local OCR observation into full-image coordinates. */
function translateRegionObservation(
  observation: RecoverRegionOcrResult['observations'][number],
  crop: VisualGraphNode['bounds'],
): RecoverRegionOcrResult['observations'][number] {
  const bounds = observation.bounds
    ? {
        height: observation.bounds.height / REGION_SCALE,
        width: observation.bounds.width / REGION_SCALE,
        x: crop.x + observation.bounds.x / REGION_SCALE,
        y: crop.y + observation.bounds.y / REGION_SCALE,
      }
    : crop;
  return { ...observation, bounds: clampRectToParent(bounds, crop) };
}

/*** Clamp a detected rectangle to integer pixel coordinates within the image. */
function clampRect(
  rect: VisualGraphNode['bounds'],
  width: number,
  height: number,
): VisualGraphNode['bounds'] {
  const x = Math.max(0, Math.floor(rect.x));
  const y = Math.max(0, Math.floor(rect.y));
  const right = Math.min(width, Math.ceil(rect.x + rect.width));
  const bottom = Math.min(height, Math.ceil(rect.y + rect.height));
  return { height: Math.max(1, bottom - y), width: Math.max(1, right - x), x, y };
}

/*** Clamp translated OCR bounds to the source crop that produced them. */
function clampRectToParent(
  rect: VisualGraphNode['bounds'],
  parent: VisualGraphNode['bounds'],
): VisualGraphNode['bounds'] {
  const x = Math.max(parent.x, rect.x);
  const y = Math.max(parent.y, rect.y);
  const right = Math.min(parent.x + parent.width, rect.x + rect.width);
  const bottom = Math.min(parent.y + parent.height, rect.y + rect.height);
  return { height: Math.max(0, bottom - y), width: Math.max(0, right - x), x, y };
}

/*** Convert an unknown thrown value into a stable diagnostic message. */
function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export { detectContourRegionsAsync } from './features/recognition/application/detectContourRegionsAsync.js';
export { normalizeImageRgbaAsync } from './features/recognition/application/normalizeImageRgbaAsync.js';
export { attachOcrObservations } from './features/recognition/domain/attachOcrObservations.js';
export { createVisualGraph } from './features/recognition/domain/createVisualGraph.js';
export type {
  ContourRegion,
  NormalizedRgbaImage,
  OcrTextObservation,
  VisualArrangement,
  VisualGraph,
  VisualGraphNode,
} from './types/recognition.js';

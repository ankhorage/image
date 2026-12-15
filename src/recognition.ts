export { detectContourRegionsAsync } from './features/recognition/application/detectContourRegionsAsync.js';
export { normalizeImageRgbaAsync } from './features/recognition/application/normalizeImageRgbaAsync.js';
export { recoverRegionOcrObservationsAsync } from './features/recognition/application/recoverRegionOcrObservationsAsync.js';
export { attachOcrObservations } from './features/recognition/domain/attachOcrObservations.js';
export { createVisualGraph } from './features/recognition/domain/createVisualGraph.js';
export type {
  ContourRegion,
  NormalizedEncodedRgbaImage,
  NormalizedRgbaImage,
  OcrTextObservation,
  RecognitionDiagnostic,
  RecoverRegionOcrInput,
  RecoverRegionOcrResult,
  RegionOcr,
  VisualArrangement,
  VisualGraph,
  VisualGraphNode,
} from './types/recognition.js';

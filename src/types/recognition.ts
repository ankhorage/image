import type { ImageRectangle } from './processing.js';

export interface NormalizedRgbaImage {
  readonly data: Uint8Array;
  readonly height: number;
  readonly width: number;
}

// RGBA pixels plus PNG bytes encoded from the same orientation-corrected source.
export interface NormalizedEncodedRgbaImage extends NormalizedRgbaImage {
  readonly encoded: Uint8Array;
}

export interface ContourRegion {
  readonly bounds: ImageRectangle;
}

export type VisualArrangement = 'grid' | 'horizontal' | 'none' | 'vertical';

export interface VisualGraphNode {
  readonly arrangement: VisualArrangement;
  readonly bounds: ImageRectangle;
  readonly children: readonly VisualGraphNode[];
  readonly id: string;
  readonly repeated: boolean;
  readonly text?: string;
}

export interface VisualGraph {
  readonly height: number;
  readonly root: VisualGraphNode;
  readonly width: number;
}

export interface OcrTextObservation {
  readonly text: string;
  readonly bounds?: ImageRectangle;
  readonly confidence?: number;
}

export interface RegionOcr {
  readonly recognizeAsync: (image: Uint8Array) => Promise<readonly OcrTextObservation[]>;
}

export interface RecoverRegionOcrInput {
  readonly graph: VisualGraph;
  readonly image: Uint8Array;
  readonly ocr: RegionOcr;
}

export interface RecognitionDiagnostic {
  readonly kind: 'ocr';
  readonly message: string;
  readonly nodeId: string;
}

export interface RecoverRegionOcrResult {
  readonly diagnostics: readonly RecognitionDiagnostic[];
  readonly observations: readonly OcrTextObservation[];
}

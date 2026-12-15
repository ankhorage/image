import type { ImageRectangle } from './processing.js';

export interface NormalizedRgbaImage {
  readonly data: Uint8Array;
  readonly height: number;
  readonly width: number;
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

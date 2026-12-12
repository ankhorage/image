import type { ImageRectangle } from './processing.js';

export interface SegmentedObject {
  readonly label: string;
  readonly score: number;
  readonly bounds: ImageRectangle;
  /** Grayscale mask image as a Buffer, same dimensions as bounds. White pixels indicate the segmented area. */
  readonly mask: Buffer;
  readonly maskWidth: number;
  readonly maskHeight: number;
}

export interface SegmentImageInput {
  readonly input: string;
  readonly output?: string;
}

export interface SegmentImageResult {
  readonly segments: readonly SegmentedObject[];
  readonly imageWidth: number;
  readonly imageHeight: number;
}

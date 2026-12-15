import type { ImageRectangle } from './processing.js';

export interface SegmentedObject {
  readonly bounds: ImageRectangle;
  readonly label: string;
  /** Grayscale mask image as a Buffer, same dimensions as bounds. White pixels indicate the segmented area. */
  readonly mask: Buffer;
  readonly maskHeight: number;
  readonly maskWidth: number;
  readonly score: number;
}

export interface SegmentImageInput {
  readonly input: string;
  readonly output?: string;
}

export interface SegmentImageResult {
  readonly imageHeight: number;
  readonly imageWidth: number;
  readonly segments: readonly SegmentedObject[];
}

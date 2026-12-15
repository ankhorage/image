import type { ImageRectangle } from './processing.js';

export interface DetectedObject {
  readonly bounds: ImageRectangle;
  readonly label: string;
  readonly score: number;
}

export interface DetectObjectsInput {
  readonly input: string;
  readonly labels: readonly string[];
}

export interface DetectObjectsResult {
  readonly imageHeight: number;
  readonly imageWidth: number;
  readonly objects: readonly DetectedObject[];
}

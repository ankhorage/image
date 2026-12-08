import type { ImageRectangle } from './processing.js';

export interface DetectedObject {
  readonly label: string;
  readonly score: number;
  readonly bounds: ImageRectangle;
}

export interface DetectObjectsInput {
  readonly input: string;
  readonly labels: readonly string[];
}

export interface DetectObjectsResult {
  readonly objects: readonly DetectedObject[];
  readonly imageWidth: number;
  readonly imageHeight: number;
}

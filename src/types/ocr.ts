import type { ImageRectangle } from './processing.js';

export interface OcrWord {
  readonly bounds: ImageRectangle;
  readonly confidence: number;
  readonly text: string;
}

export interface OcrLine {
  readonly bounds: ImageRectangle;
  readonly confidence: number;
  readonly text: string;
  readonly words: readonly OcrWord[];
}

export interface OcrResult {
  readonly confidence: number;
  readonly lines: readonly OcrLine[];
  readonly text: string;
  readonly words: readonly OcrWord[];
}

// Page segmentation: `auto` for whole images, `single-line` for one cropped line of text.
export type OcrMode = 'auto' | 'single-line';

export interface RecognizeTextInput {
  // Image file path or in-memory encoded image bytes (PNG, JPEG, ...).
  readonly input: string | Uint8Array;
  readonly lang?: string;
  // Local directory containing the trained data; no download occurs when set. Must be non-blank.
  readonly langPath?: string;
  // Defaults to `auto`.
  readonly mode?: OcrMode;
}

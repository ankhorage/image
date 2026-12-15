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

export interface RecognizeTextInput {
  readonly input: string;
  readonly lang?: string;
}

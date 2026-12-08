import type { ImageRectangle } from './processing.js';

export interface OcrWord {
  readonly text: string;
  readonly confidence: number;
  readonly bounds: ImageRectangle;
}

export interface OcrLine {
  readonly text: string;
  readonly confidence: number;
  readonly bounds: ImageRectangle;
  readonly words: readonly OcrWord[];
}

export interface OcrResult {
  readonly text: string;
  readonly confidence: number;
  readonly lines: readonly OcrLine[];
  readonly words: readonly OcrWord[];
}

export interface RecognizeTextInput {
  readonly input: string;
  readonly lang?: string;
}

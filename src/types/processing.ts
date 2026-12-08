export interface ImageRectangle {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface SmartCropInput {
  readonly imageWidth: number;
  readonly imageHeight: number;
  readonly subject?: ImageRectangle;
  readonly textBounds: readonly ImageRectangle[];
  readonly ratio: number | 'golden';
}

export type SmartCropSelection =
  | {
      readonly status: 'selected';
      readonly bounds: ImageRectangle;
      readonly retainedExternalTextArea: number;
    }
  | {
      readonly status: 'uncertain';
      readonly reason: 'missing-subject' | 'invalid-geometry' | 'aspect-ratio-impossible';
    };

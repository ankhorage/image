export interface ImageRectangle {
  readonly height: number;
  readonly width: number;
  readonly x: number;
  readonly y: number;
}

export interface SmartCropInput {
  readonly imageHeight: number;
  readonly imageWidth: number;
  readonly ratio: 'golden' | number;
  /** All detected text bounds. Classify product lettering via productTextBounds to avoid misclassification. */
  readonly textBounds: readonly ImageRectangle[];
  /**
   * Text bounds explicitly classified as lettering on the product itself.
   * When provided, only these intersecting boxes are preserved; intersecting boxes
   * absent from this list are reported as ambiguous rather than assumed to be product text.
   */
  readonly productTextBounds?: readonly ImageRectangle[];
  readonly subject?: ImageRectangle;
}

export type SmartCropSelection =
  | {
      readonly bounds: ImageRectangle;
      readonly retainedExternalTextArea: number;
      readonly status: 'selected';
    }
  | {
      readonly reason:
        'ambiguous-text' | 'aspect-ratio-impossible' | 'invalid-geometry' | 'missing-subject';
      readonly status: 'uncertain';
    };

export interface ImageInfo {
  readonly channels: number;
  readonly format: string;
  readonly hasAlpha: boolean;
  readonly height: number;
  readonly metadata: Readonly<Record<string, unknown>>;
  readonly width: number;
  readonly density?: number;
  readonly size?: number;
}

export type ImageFit = 'contain' | 'cover' | 'fill' | 'inside' | 'outside';

export interface ResizeInput {
  readonly input: string;
  readonly output: string;
  readonly fit?: ImageFit;
  readonly height?: number;
  readonly width?: number;
  readonly withoutEnlargement?: boolean;
}

export interface CropInput {
  readonly height: number;
  readonly input: string;
  readonly output: string;
  readonly width: number;
  readonly x: number;
  readonly y: number;
}

export interface ConvertInput {
  readonly format: 'avif' | 'gif' | 'jpeg' | 'jpg' | 'png' | 'tiff' | 'webp';
  readonly input: string;
  readonly output: string;
  readonly quality?: number;
}

export interface OptimizeInput {
  readonly input: string;
  readonly output: string;
  readonly lossless?: boolean;
  readonly quality?: number;
}

export interface TrimInput {
  readonly input: string;
  readonly output: string;
}

export type ContentAwareCropFocus = 'product';
export type ContentAwareCropExclude = 'external-text';

export interface ContentAwareCropInput {
  readonly input: string;
  readonly output: string;
  readonly exclude?: ContentAwareCropExclude;
  readonly focus?: ContentAwareCropFocus;
  readonly labels?: readonly string[];
  readonly ratio?: 'golden' | number;
}

export interface ContentAwareCropResult {
  readonly bounds: ImageRectangle;
  readonly output: string;
  readonly status: 'selected' | 'uncertain';
  readonly reason?: string;
  readonly retainedExternalTextArea?: number;
  readonly subject?: ImageRectangle;
}

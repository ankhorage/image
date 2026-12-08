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
  /** All detected text bounds. Classify product lettering via productTextBounds to avoid misclassification. */
  readonly textBounds: readonly ImageRectangle[];
  /**
   * Text bounds explicitly classified as lettering on the product itself.
   * When provided, only these intersecting boxes are preserved; intersecting boxes
   * absent from this list are reported as ambiguous rather than assumed to be product text.
   */
  readonly productTextBounds?: readonly ImageRectangle[];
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
      readonly reason:
        'missing-subject' | 'invalid-geometry' | 'aspect-ratio-impossible' | 'ambiguous-text';
    };

export interface ImageInfo {
  readonly width: number;
  readonly height: number;
  readonly format: string;
  readonly channels: number;
  readonly size?: number;
  readonly hasAlpha: boolean;
  readonly density?: number;
  readonly metadata: Readonly<Record<string, unknown>>;
}

export type ImageFit = 'cover' | 'contain' | 'fill' | 'inside' | 'outside';

export interface ResizeInput {
  readonly input: string;
  readonly output: string;
  readonly width?: number;
  readonly height?: number;
  readonly fit?: ImageFit;
  readonly withoutEnlargement?: boolean;
}

export interface CropInput {
  readonly input: string;
  readonly output: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface ConvertInput {
  readonly input: string;
  readonly output: string;
  readonly format: 'jpeg' | 'jpg' | 'png' | 'webp' | 'avif' | 'tiff' | 'gif';
  readonly quality?: number;
}

export interface OptimizeInput {
  readonly input: string;
  readonly output: string;
  readonly quality?: number;
  readonly lossless?: boolean;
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
  readonly focus?: ContentAwareCropFocus;
  readonly exclude?: ContentAwareCropExclude;
  readonly ratio?: number | 'golden';
  readonly labels?: readonly string[];
}

export interface ContentAwareCropResult {
  readonly output: string;
  readonly bounds: ImageRectangle;
  readonly subject?: ImageRectangle;
  readonly retainedExternalTextArea?: number;
  readonly status: 'selected' | 'uncertain';
  readonly reason?: string;
}

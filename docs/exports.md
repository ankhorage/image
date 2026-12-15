# Public API

## attachOcrObservations

Kind: `function`
Module: `src/features/recognition/domain/attachOcrObservations.ts`
Source: `src/features/recognition/domain/attachOcrObservations.ts:10:1`

Attach generic OCR text to the smallest visual region containing each observation center.

### Signatures

- `(graph: VisualGraph, observations: readonly OcrTextObservation[]) => VisualGraph`
  - graph: `VisualGraph`
  - observations: `readonly OcrTextObservation[]`
  - returns: `VisualGraph`

## ContentAwareCropExclude

Kind: `unknown`
Module: `src/types/processing.ts`
Source: `src/types/processing.ts:86:1`

## ContentAwareCropFocus

Kind: `unknown`
Module: `src/types/processing.ts`
Source: `src/types/processing.ts:85:1`

## ContentAwareCropInput

Kind: `type`
Module: `src/types/processing.ts`
Source: `src/types/processing.ts:88:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| exclude | property | `"external-text" \| undefined` | no |  |
| focus | property | `"product" \| undefined` | no |  |
| input | property | `string` | yes |  |
| labels | property | `readonly string[] \| undefined` | no |  |
| output | property | `string` | yes |  |
| ratio | property | `number \| "golden" \| undefined` | no |  |

## ContentAwareCropResult

Kind: `type`
Module: `src/types/processing.ts`
Source: `src/types/processing.ts:97:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| bounds | property | `ImageRectangle` | yes |  |
| output | property | `string` | yes |  |
| reason | property | `string \| undefined` | no |  |
| retainedExternalTextArea | property | `number \| undefined` | no |  |
| status | property | `"selected" \| "uncertain"` | yes |  |
| subject | property | `ImageRectangle \| undefined` | no |  |

## ContourRegion

Kind: `type`
Module: `src/types/recognition.ts`
Source: `src/types/recognition.ts:14:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| bounds | property | `ImageRectangle` | yes |  |

## convertImageAsync

Kind: `function`
Module: `src/features/processing/application/convertImageAsync.ts`
Source: `src/features/processing/application/convertImageAsync.ts:5:1`

Re-encode an image into the requested output format, applying optional quality settings.

### Signatures

- `(input: ConvertInput) => Promise<void>`
  - input: `ConvertInput`
  - returns: `Promise<void>`

## ConvertInput

Kind: `type`
Module: `src/types/processing.ts`
Source: `src/types/processing.ts:66:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| format | property | `"avif" \| "gif" \| "jpeg" \| "jpg" \| "png" \| "tiff" \| "webp"` | yes |  |
| input | property | `string` | yes |  |
| output | property | `string` | yes |  |
| quality | property | `number \| undefined` | no |  |

## createVisualGraph

Kind: `function`
Module: `src/features/recognition/domain/createVisualGraph.ts`
Source: `src/features/recognition/domain/createVisualGraph.ts:13:1`

Build a deterministic containment and arrangement graph from contour regions.

### Signatures

- `(regions: readonly ContourRegion[], width: number, height: number) => VisualGraph`
  - height: `number`
  - regions: `readonly ContourRegion[]`
  - width: `number`
  - returns: `VisualGraph`

## cropImageAsync

Kind: `function`
Module: `src/features/processing/application/cropImageAsync.ts`
Source: `src/features/processing/application/cropImageAsync.ts:5:1`

Extract a pixel-aligned rectangle from a source image and write it to the output path.

### Signatures

- `(input: CropInput) => Promise<void>`
  - input: `CropInput`
  - returns: `Promise<void>`

## CropInput

Kind: `type`
Module: `src/types/processing.ts`
Source: `src/types/processing.ts:57:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| height | property | `number` | yes |  |
| input | property | `string` | yes |  |
| output | property | `string` | yes |  |
| width | property | `number` | yes |  |
| x | property | `number` | yes |  |
| y | property | `number` | yes |  |

## detectContourRegionsAsync

Kind: `function`
Module: `src/features/recognition/application/detectContourRegionsAsync.ts`
Source: `src/features/recognition/application/detectContourRegionsAsync.ts:15:1`

Detect stable rectangular regions from normalized RGBA pixels with OpenCV contours.

### Signatures

- `(pixels: NormalizedRgbaImage) => Promise<readonly ContourRegion[]>`
  - pixels: `NormalizedRgbaImage`
  - returns: `Promise<readonly ContourRegion[]>`

## getImageInfoAsync

Kind: `function`
Module: `src/features/processing/application/getImageInfoAsync.ts`
Source: `src/features/processing/application/getImageInfoAsync.ts:5:1`

Read image metadata without decoding pixel data, returning dimensions, format, and channel details.

### Signatures

- `(input: string) => Promise<ImageInfo>`
  - input: `string`
  - returns: `Promise<ImageInfo>`

## ImageFit

Kind: `unknown`
Module: `src/types/processing.ts`
Source: `src/types/processing.ts:46:1`

## ImageInfo

Kind: `type`
Module: `src/types/processing.ts`
Source: `src/types/processing.ts:35:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| channels | property | `number` | yes |  |
| density | property | `number \| undefined` | no |  |
| format | property | `string` | yes |  |
| hasAlpha | property | `boolean` | yes |  |
| height | property | `number` | yes |  |
| metadata | property | `Readonly<Record<string, unknown>>` | yes |  |
| size | property | `number \| undefined` | no |  |
| width | property | `number` | yes |  |

## ImageRectangle

Kind: `type`
Module: `src/types/processing.ts`
Source: `src/types/processing.ts:1:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| height | property | `number` | yes |  |
| width | property | `number` | yes |  |
| x | property | `number` | yes |  |
| y | property | `number` | yes |  |

## NormalizedEncodedRgbaImage

Kind: `type`
Module: `src/types/recognition.ts`
Source: `src/types/recognition.ts:10:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| data | property | `Uint8Array<ArrayBufferLike>` | yes |  |
| encoded | property | `Uint8Array<ArrayBufferLike>` | yes |  |
| height | property | `number` | yes |  |
| width | property | `number` | yes |  |

## NormalizedRgbaImage

Kind: `type`
Module: `src/types/recognition.ts`
Source: `src/types/recognition.ts:3:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| data | property | `Uint8Array<ArrayBufferLike>` | yes |  |
| height | property | `number` | yes |  |
| width | property | `number` | yes |  |

## normalizeImageRgbaAsync

Kind: `function`
Module: `src/features/recognition/application/normalizeImageRgbaAsync.ts`
Source: `src/features/recognition/application/normalizeImageRgbaAsync.ts:8:1`

Decode an image into orientation-corrected, alpha-inclusive RGBA pixels and return lossless PNG
bytes of the same corrected image, so OCR on the bytes and graph coordinates share one system.

### Signatures

- `(input: string | Uint8Array<ArrayBufferLike>) => Promise<NormalizedEncodedRgbaImage>`
  - input: `string | Uint8Array<ArrayBufferLike>`
  - returns: `Promise<NormalizedEncodedRgbaImage>`

## OcrTextObservation

Kind: `type`
Module: `src/types/recognition.ts`
Source: `src/types/recognition.ts:35:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| bounds | property | `ImageRectangle \| undefined` | no |  |
| confidence | property | `number \| undefined` | no |  |
| text | property | `string` | yes |  |

## optimizeImageAsync

Kind: `function`
Module: `src/features/processing/application/optimizeImageAsync.ts`
Source: `src/features/processing/application/optimizeImageAsync.ts:5:1`

Re-encode an image in the original format with tuned quality settings to minimize file size.

### Signatures

- `(input: OptimizeInput) => Promise<void>`
  - input: `OptimizeInput`
  - returns: `Promise<void>`

## OptimizeInput

Kind: `type`
Module: `src/types/processing.ts`
Source: `src/types/processing.ts:73:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| input | property | `string` | yes |  |
| lossless | property | `boolean \| undefined` | no |  |
| output | property | `string` | yes |  |
| quality | property | `number \| undefined` | no |  |

## RecognitionDiagnostic

Kind: `type`
Module: `src/types/recognition.ts`
Source: `src/types/recognition.ts:51:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| kind | property | `"ocr"` | yes |  |
| message | property | `string` | yes |  |
| nodeId | property | `string` | yes |  |

## RecoverRegionOcrInput

Kind: `type`
Module: `src/types/recognition.ts`
Source: `src/types/recognition.ts:45:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| graph | property | `VisualGraph` | yes |  |
| image | property | `Uint8Array<ArrayBufferLike>` | yes |  |
| ocr | property | `RegionOcr` | yes |  |

## recoverRegionOcrObservationsAsync

Kind: `function`
Module: `src/features/recognition/application/recoverRegionOcrObservationsAsync.ts`
Source: `src/features/recognition/application/recoverRegionOcrObservationsAsync.ts:15:1`

Recover text from meaningful textless regions with deterministic local OCR crops.

### Signatures

- `(input: RecoverRegionOcrInput) => Promise<RecoverRegionOcrResult>`
  - input: `RecoverRegionOcrInput`
  - returns: `Promise<RecoverRegionOcrResult>`

## RecoverRegionOcrResult

Kind: `type`
Module: `src/types/recognition.ts`
Source: `src/types/recognition.ts:57:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| diagnostics | property | `readonly RecognitionDiagnostic[]` | yes |  |
| observations | property | `readonly OcrTextObservation[]` | yes |  |

## RegionOcr

Kind: `type`
Module: `src/types/recognition.ts`
Source: `src/types/recognition.ts:41:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| recognizeAsync | property | `(image: Uint8Array) => Promise<readonly OcrTextObservation[]>` | yes |  |

## resizeImageAsync

Kind: `function`
Module: `src/features/processing/application/resizeImageAsync.ts`
Source: `src/features/processing/application/resizeImageAsync.ts:5:1`

Resize an image to the requested dimensions, using the named fit strategy when both axes are given.

### Signatures

- `(input: ResizeInput) => Promise<void>`
  - input: `ResizeInput`
  - returns: `Promise<void>`

## ResizeInput

Kind: `type`
Module: `src/types/processing.ts`
Source: `src/types/processing.ts:48:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| fit | property | `ImageFit \| undefined` | no |  |
| height | property | `number \| undefined` | no |  |
| input | property | `string` | yes |  |
| output | property | `string` | yes |  |
| width | property | `number \| undefined` | no |  |
| withoutEnlargement | property | `boolean \| undefined` | no |  |

## selectSmartCrop

Kind: `function`
Module: `src/features/processing/domain/selectSmartCrop.ts`
Source: `src/features/processing/domain/selectSmartCrop.ts:15:1`

Select a pixel-aligned crop around a detected subject, preserving product lettering and
minimizing retained external text. Respects the requested aspect ratio, using an exact
integer solution for rational ratios and an appropriate pixel approximation for irrational
ones such as the golden ratio. The search is constrained to the available image dimensions so
that a valid compact crop is preferred over reporting uncertainty. Reports uncertainty rather
than cutting the subject when reliable automatic selection is not possible.

### Signatures

- `(input: SmartCropInput) => SmartCropSelection`
  - input: `SmartCropInput`
  - returns: `SmartCropSelection`

## smartCropImageAsync

Kind: `function`
Module: `src/features/processing/application/smartCropImageAsync.ts`
Source: `src/features/processing/application/smartCropImageAsync.ts:24:1`

Combine zero-shot object detection and OCR to select the optimal crop region for the main
subject, then apply it. When --exclude external-text is requested, OCR results are classified
with recognition evidence: words that are confidently recognized and lie on the detected
subject's segmentation mask are product lettering; words outside the subject are external text;
words intersecting the subject without that evidence make the selection uncertain. Reports the selection
outcome and retained external text area.

### Signatures

- `(input: ContentAwareCropInput) => Promise<ContentAwareCropResult>`
  - input: `ContentAwareCropInput`
  - returns: `Promise<ContentAwareCropResult>`

## SmartCropInput

Kind: `type`
Module: `src/types/processing.ts`
Source: `src/types/processing.ts:8:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| imageHeight | property | `number` | yes |  |
| imageWidth | property | `number` | yes |  |
| productTextBounds | property | `readonly ImageRectangle[] \| undefined` | no |  |
| ratio | property | `number \| "golden"` | yes |  |
| subject | property | `ImageRectangle \| undefined` | no |  |
| textBounds | property | `readonly ImageRectangle[]` | yes |  |

## SmartCropSelection

Kind: `unknown`
Module: `src/types/processing.ts`
Source: `src/types/processing.ts:23:1`

## trimImageAsync

Kind: `function`
Module: `src/features/processing/application/trimImageAsync.ts`
Source: `src/features/processing/application/trimImageAsync.ts:5:1`

Remove solid-color borders from all edges of an image, writing the trimmed result to the output path.

### Signatures

- `(input: TrimInput) => Promise<void>`
  - input: `TrimInput`
  - returns: `Promise<void>`

## TrimInput

Kind: `type`
Module: `src/types/processing.ts`
Source: `src/types/processing.ts:80:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| input | property | `string` | yes |  |
| output | property | `string` | yes |  |

## VisualArrangement

Kind: `unknown`
Module: `src/types/recognition.ts`
Source: `src/types/recognition.ts:18:1`

## VisualGraph

Kind: `type`
Module: `src/types/recognition.ts`
Source: `src/types/recognition.ts:29:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| height | property | `number` | yes |  |
| root | property | `VisualGraphNode` | yes |  |
| width | property | `number` | yes |  |

## VisualGraphNode

Kind: `type`
Module: `src/types/recognition.ts`
Source: `src/types/recognition.ts:20:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| arrangement | property | `VisualArrangement` | yes |  |
| bounds | property | `ImageRectangle` | yes |  |
| children | property | `readonly VisualGraphNode[]` | yes |  |
| id | property | `string` | yes |  |
| repeated | property | `boolean` | yes |  |
| text | property | `string \| undefined` | no |  |

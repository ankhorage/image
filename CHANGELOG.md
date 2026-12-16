# Changelog

## 0.4.1

### Patch Changes

- 50c28db: Fix `recognizeTextAsync` so unavailable local OCR trained data rejects the returned promise instead of raising an uncaught Tesseract worker error.

## 0.4.0

### Minor Changes

- 00452ec: Extend `recognizeTextAsync` with an explicit local `langPath`, in-memory encoded image input, and a `mode` option for whole-image (`auto`, default) or regional (`single-line`) recognition. `normalizeImageRgbaAsync` now also returns PNG `encoded` bytes from the same orientation-corrected source as the RGBA pixels.

## 0.3.0

### Minor Changes

- 5f39161: Add deterministic RGBA, contour-region, visual-graph, and OCR attachment recognition primitives.

## 0.2.0

### Minor Changes

- 3e0ba27: Add image analysis and processing capabilities with smart cropping, OCR, zero-shot object detection, semantic segmentation, background removal, and format operations.

  - Fix smart-crop aspect ratio: use `fitCropDimensions` to find the minimum-area integer solution (4:3 with 5×5 subject → 8×6, not independent rounding)
  - Fix OCR text classification: introduce optional `productTextBounds` on `SmartCropInput`; without it the existing implicit classification is preserved; with it, intersecting-but-unclassified text signals `ambiguous-text` uncertainty
  - Add `getImageInfoAsync`, `cropImageAsync`, `resizeImageAsync`, `trimImageAsync`, `convertImageAsync`, `optimizeImageAsync`, `smartCropImageAsync` via `sharp`
  - Add `recognizeTextAsync` via `tesseract.js` with language, bounding box, and confidence support
  - Add `detectObjectsAsync` via `@huggingface/transformers` zero-shot object detection
  - Add `segmentImageAsync` via `@huggingface/transformers` image segmentation
  - Add `removeBackgroundAsync` via `@huggingface/transformers` RMBG model
  - Expose public subpaths: `@ankhorage/image/processing`, `/ocr`, `/detection`, `/segmentation`, `/background`, `/cli`
  - Register `ankh image info/ocr/detect/segment/crop/resize/trim/remove-background/convert/optimize` CLI commands through the Ankh provider discovery mechanism

### Patch Changes

- 26269cf: Defer native Sharp loading until an image operation runs so package entrypoints remain importable when optional platform artifacts are omitted.
- 6eeb06c: Align the package bootstrap metadata with the supported runtime and module conventions.

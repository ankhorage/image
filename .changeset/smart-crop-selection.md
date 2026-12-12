---
'@ankhorage/image': minor
---

Add image analysis and processing capabilities with smart cropping, OCR, zero-shot object detection, semantic segmentation, background removal, and format operations.

- Fix smart-crop aspect ratio: use `fitCropDimensions` to find the minimum-area integer solution (4:3 with 5×5 subject → 8×6, not independent rounding)
- Fix OCR text classification: introduce optional `productTextBounds` on `SmartCropInput`; without it the existing implicit classification is preserved; with it, intersecting-but-unclassified text signals `ambiguous-text` uncertainty
- Add `getImageInfoAsync`, `cropImageAsync`, `resizeImageAsync`, `trimImageAsync`, `convertImageAsync`, `optimizeImageAsync`, `smartCropImageAsync` via `sharp`
- Add `recognizeTextAsync` via `tesseract.js` with language, bounding box, and confidence support
- Add `detectObjectsAsync` via `@huggingface/transformers` zero-shot object detection
- Add `segmentImageAsync` via `@huggingface/transformers` image segmentation
- Add `removeBackgroundAsync` via `@huggingface/transformers` RMBG model
- Expose public subpaths: `@ankhorage/image/processing`, `/ocr`, `/detection`, `/segmentation`, `/background`, `/cli`
- Register `ankh image info/ocr/detect/segment/crop/resize/trim/remove-background/convert/optimize` CLI commands through the Ankh provider discovery mechanism

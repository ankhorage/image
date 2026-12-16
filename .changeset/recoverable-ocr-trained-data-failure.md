---
'@ankhorage/image': patch
---

Fix `recognizeTextAsync` so unavailable local OCR trained data rejects the returned promise instead of raising an uncaught Tesseract worker error.

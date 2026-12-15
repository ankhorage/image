---
'@ankhorage/image': minor
---

Extend `recognizeTextAsync` with an explicit local `langPath`, in-memory encoded image input, and a `mode` option for whole-image (`auto`, default) or regional (`single-line`) recognition. `normalizeImageRgbaAsync` now also returns PNG `encoded` bytes from the same orientation-corrected source as the RGBA pixels.

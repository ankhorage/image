---
'@ankhorage/image': patch
---

Defer native Sharp loading until an image operation runs so package entrypoints remain importable when optional platform artifacts are omitted.

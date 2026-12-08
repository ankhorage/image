# Public API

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

## selectSmartCrop

Kind: `function`
Module: `src/features/processing/domain/selectSmartCrop.ts`
Source: `src/features/processing/domain/selectSmartCrop.ts:11:1`

Select a pixel-aligned crop around a detected subject, preserving intersecting text and
minimizing retained external text. Report uncertainty rather than cutting the subject.

### Signatures

- `(input: SmartCropInput) => SmartCropSelection`
  - input: `SmartCropInput`
  - returns: `SmartCropSelection`

## SmartCropInput

Kind: `type`
Module: `src/types/processing.ts`
Source: `src/types/processing.ts:8:1`

### Members

| Name | Kind | Type | Required | Description |
| --- | --- | --- | --- | --- |
| imageHeight | property | `number` | yes |  |
| imageWidth | property | `number` | yes |  |
| ratio | property | `number \| "golden"` | yes |  |
| subject | property | `ImageRectangle \| undefined` | no |  |
| textBounds | property | `readonly ImageRectangle[]` | yes |  |

## SmartCropSelection

Kind: `unknown`
Module: `src/types/processing.ts`
Source: `src/types/processing.ts:16:1`

import { expect, test } from 'bun:test';

import sharp from 'sharp';

import { recoverRegionOcrObservationsAsync } from '../../../recognition.js';

/*** Create a deterministic encoded image fixture for crop preprocessing assertions. */
async function createFixtureAsync(): Promise<Uint8Array> {
  return Uint8Array.from(
    await sharp({
      create: {
        background: '#ffffff',
        channels: 4,
        height: 100,
        width: 120,
      },
    })
      .png()
      .toBuffer(),
  );
}

test('recovers scaled local OCR and translates crop-local bounds to image coordinates', async () => {
  let receivedSize: { readonly height?: number; readonly width?: number } = {};
  const result = await recoverRegionOcrObservationsAsync({
    graph: {
      height: 100,
      root: {
        arrangement: 'none',
        bounds: { height: 100, width: 120, x: 0, y: 0 },
        children: [
          {
            arrangement: 'none',
            bounds: { height: 20, width: 50, x: 10, y: 20 },
            children: [],
            id: 'region-001',
            repeated: false,
          },
        ],
        id: 'image',
        repeated: false,
      },
      width: 120,
    },
    image: await createFixtureAsync(),
    ocr: {
      recognizeAsync: async (image) => {
        receivedSize = await sharp(Buffer.from(image)).metadata();
        return [
          {
            bounds: { height: 20, width: 60, x: 20, y: 10 },
            confidence: 0.96,
            text: 'Start assessment',
          },
        ];
      },
    },
  });

  expect(receivedSize).toMatchObject({ height: 40, width: 100 });
  expect(result).toEqual({
    diagnostics: [],
    observations: [
      {
        bounds: { height: 10, width: 30, x: 20, y: 25 },
        confidence: 0.96,
        text: 'Start assessment',
      },
    ],
  });
});

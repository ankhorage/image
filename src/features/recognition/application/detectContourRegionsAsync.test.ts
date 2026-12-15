import { expect, test } from 'bun:test';

import { detectContourRegionsAsync } from '../../../recognition.js';

/*** Produce deterministic white RGBA pixels with black rectangular contours. */
function createFixturePixels(): Uint8Array {
  const width = 80;
  const height = 60;
  const pixels = new Uint8Array(width * height * 4).fill(255);
  const rectangles = [
    { height: 16, width: 24, x: 8, y: 8 },
    { height: 16, width: 24, x: 42, y: 8 },
  ];
  rectangles.forEach((rectangle) => {
    const { height, width: rectangleWidth, x: rectangleX, y: rectangleY } = rectangle;
    for (let y = rectangleY; y < rectangleY + height; y += 1) {
      for (let x = rectangleX; x < rectangleX + rectangleWidth; x += 1) {
        if (
          x === rectangleX ||
          x === rectangleX + rectangleWidth - 1 ||
          y === rectangleY ||
          y === rectangleY + height - 1
        ) {
          const offset = (y * width + x) * 4;
          pixels.set([0, 0, 0, 255], offset);
        }
      }
    }
  });
  return pixels;
}

test('detects stable contour regions from normalized RGBA pixels', async () => {
  const regions = await detectContourRegionsAsync({
    data: createFixturePixels(),
    height: 60,
    width: 80,
  });

  expect(regions).toEqual([
    { bounds: { height: 14, width: 22, x: 43, y: 9 } },
    { bounds: { height: 14, width: 22, x: 9, y: 9 } },
  ]);
});

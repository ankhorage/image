import { expect, test } from 'bun:test';

import { consolidateContourRegions } from './consolidateContourRegions.js';

test('consolidates adjacent contour fragments into a deterministic multiline region', () => {
  const consolidated = consolidateContourRegions(
    [
      { bounds: { height: 20, width: 30, x: 10, y: 10 } },
      { bounds: { height: 20, width: 30, x: 45, y: 10 } },
      { bounds: { height: 20, width: 30, x: 10, y: 35 } },
      { bounds: { height: 20, width: 30, x: 45, y: 35 } },
      { bounds: { height: 90, width: 120, x: 100, y: 100 } },
    ],
    500,
    500,
  );

  expect(consolidated).toEqual([
    { bounds: { height: 90, width: 120, x: 100, y: 100 } },
    { bounds: { height: 45, width: 65, x: 10, y: 10 } },
  ]);
});

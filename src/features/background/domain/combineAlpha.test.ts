import { expect, test } from 'bun:test';

import { combineAlpha } from './combineAlpha.js';

test('keeps transparent pixels transparent and scales partial transparency by the mask', () => {
  const result = combineAlpha(
    Uint8Array.from([0, 0, 255, 128, 200]),
    Uint8Array.from([255, 100, 255, 255, 128]),
  );
  expect([...result]).toEqual([0, 0, 255, 128, 100]);
});

test('removes opaque pixels the mask marks as background', () => {
  expect([...combineAlpha(Uint8Array.from([255, 255]), Uint8Array.from([0, 51]))]).toEqual([0, 51]);
});

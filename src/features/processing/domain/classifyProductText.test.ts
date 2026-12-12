import { expect, test } from 'bun:test';

import { selectSmartCrop } from '../../../processing.js';
import { classifyProductText, selectSubjectMask, type SubjectMask } from './classifyProductText.js';

const subject = { x: 30, y: 30, width: 40, height: 40 };

/** 100x100 mask whose foreground is the given rectangle. */
function maskOf(rect: { x: number; y: number; width: number; height: number }): SubjectMask {
  const data = new Uint8Array(100 * 100);
  const { x: left, y: top, width, height } = rect;
  for (let y = top; y < top + height; y++) {
    for (let x = left; x < left + width; x++) data[y * 100 + x] = 255;
  }
  return { width: 100, height: 100, data };
}

const subjectMask = maskOf(subject);
const onProduct = { confidence: 95, bounds: { x: 40, y: 40, width: 20, height: 10 } };

test('selects the segment that matches the detected subject and rejects poor matches', () => {
  const background = maskOf({ x: 0, y: 0, width: 100, height: 100 });
  expect(selectSubjectMask([background, subjectMask], subject, 100, 100)).toBe(subjectMask);
  expect(selectSubjectMask([background], subject, 100, 100)).toBeUndefined();
});

test('classifies confident words on the subject mask as product lettering', () => {
  expect(classifyProductText([onProduct], subject, subjectMask, 100, 100)).toEqual([
    onProduct.bounds,
  ]);
});

test('does not classify a word inside the subject box but off the subject mask', () => {
  const sign = { confidence: 95, bounds: { x: 30, y: 30, width: 10, height: 10 } };
  const lShape = maskOf({ x: 45, y: 30, width: 25, height: 40 });
  expect(classifyProductText([sign], subject, lShape, 100, 100)).toEqual([]);
});

test('does not classify low-confidence words or classify without a subject mask', () => {
  const faint = { ...onProduct, confidence: 30 };
  expect(classifyProductText([faint], subject, subjectMask, 100, 100)).toEqual([]);
  expect(classifyProductText([onProduct], subject, undefined, 100, 100)).toEqual([]);
});

test('preserves product lettering in the crop and reports ambiguity for unverified text', () => {
  const external = { x: 5, y: 5, width: 10, height: 10 };
  const verified = selectSmartCrop({
    imageWidth: 100,
    imageHeight: 100,
    subject,
    textBounds: [onProduct.bounds, external],
    productTextBounds: classifyProductText([onProduct], subject, subjectMask, 100, 100),
    ratio: 1,
  });
  expect(verified.status).toBe('selected');

  const unverified = selectSmartCrop({
    imageWidth: 100,
    imageHeight: 100,
    subject,
    textBounds: [onProduct.bounds, external],
    productTextBounds: classifyProductText([onProduct], subject, undefined, 100, 100),
    ratio: 1,
  });
  expect(unverified).toEqual({ status: 'uncertain', reason: 'ambiguous-text' });
});

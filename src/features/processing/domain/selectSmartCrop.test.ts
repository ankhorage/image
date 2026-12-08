import { expect, test } from 'bun:test';

import { selectSmartCrop } from '../../../processing.js';

const subject = { x: 30, y: 30, width: 40, height: 40 };

test('selects a golden-ratio crop that preserves the subject and minimizes external text', () => {
  // The golden ratio (≈1.618) is irrational. For a 40×40 subject the best pixel approximation
  // is 89×55 (89/55 ≈ 1.6181), which fits within the 100×100 image.
  const result = selectSmartCrop({
    imageWidth: 100,
    imageHeight: 100,
    subject,
    textBounds: [
      { x: 8, y: 30, width: 20, height: 20 },
      { x: 40, y: 40, width: 20, height: 10 },
    ],
    ratio: 'golden',
  });
  expect(result).toEqual({
    status: 'selected',
    bounds: { x: 11, y: 23, width: 89, height: 55 },
    retainedExternalTextArea: 340,
  });
});

test('selects an exact 4:3 crop for a rational ratio', () => {
  // For a 4:3 ratio and a 5×5 subject, the minimum exact integer crop is 8×6.
  const result = selectSmartCrop({
    imageWidth: 100,
    imageHeight: 100,
    subject: { x: 10, y: 10, width: 5, height: 5 },
    textBounds: [],
    ratio: 4 / 3,
  });
  expect(result).toEqual({
    status: 'selected',
    bounds: { x: 9, y: 9, width: 8, height: 6 },
    retainedExternalTextArea: 0,
  });
});

test('preserves the entire text observation when it intersects the subject', () => {
  const result = selectSmartCrop({
    imageWidth: 100,
    imageHeight: 100,
    subject,
    textBounds: [{ x: 25, y: 40, width: 10, height: 10 }],
    ratio: 1,
  });
  expect(result).toEqual({
    status: 'selected',
    bounds: { x: 25, y: 28, width: 45, height: 45 },
    retainedExternalTextArea: 0,
  });
});

test('reports uncertainty when the requested ratio cannot contain the subject', () => {
  expect(
    selectSmartCrop({
      imageWidth: 100,
      imageHeight: 100,
      subject,
      textBounds: [],
      ratio: 4,
    }),
  ).toEqual({ status: 'uncertain', reason: 'aspect-ratio-impossible' });
});

test('reports uncertainty when detection provides no subject', () => {
  expect(
    selectSmartCrop({
      imageWidth: 100,
      imageHeight: 100,
      textBounds: [],
      ratio: 1,
    }),
  ).toEqual({ status: 'uncertain', reason: 'missing-subject' });
});

test('rejects subject bounds outside the source image', () => {
  expect(
    selectSmartCrop({
      imageWidth: 100,
      imageHeight: 100,
      subject: { ...subject, x: 90 },
      textBounds: [],
      ratio: 1,
    }),
  ).toEqual({ status: 'uncertain', reason: 'invalid-geometry' });
});

test('reports ambiguous-text when intersecting text is unclassified with explicit productTextBounds', () => {
  expect(
    selectSmartCrop({
      imageWidth: 100,
      imageHeight: 100,
      subject,
      textBounds: [{ x: 25, y: 40, width: 10, height: 10 }],
      productTextBounds: [],
      ratio: 1,
    }),
  ).toEqual({ status: 'uncertain', reason: 'ambiguous-text' });
});

test('preserves product lettering and excludes external text when classification is provided', () => {
  const productText = { x: 35, y: 40, width: 10, height: 10 };
  const externalText = { x: 5, y: 5, width: 15, height: 15 };
  const result = selectSmartCrop({
    imageWidth: 200,
    imageHeight: 200,
    subject,
    textBounds: [productText, externalText],
    productTextBounds: [productText],
    ratio: 1,
  });
  expect(result.status).toBe('selected');
});

test('selects a valid crop when image boundary prevents the initially wider candidate', () => {
  // The subject is 40x40 in a 60x60 image; ratio=1.5 (3:2).
  // Minimum exact 3:2 crop fitting 40x40 is 60x40 (60/40=1.5) — exactly at image edge.
  // The old search without image-boundary constraint could report impossible; new search finds it.
  const result = selectSmartCrop({
    imageWidth: 60,
    imageHeight: 60,
    subject: { x: 10, y: 10, width: 40, height: 40 },
    textBounds: [],
    ratio: 3 / 2,
  });
  expect(result.status).toBe('selected');
  if (result.status === 'selected') {
    expect(result.bounds.width).toBeLessThanOrEqual(60);
    expect(result.bounds.height).toBeLessThanOrEqual(60);
    expect(result.bounds.width / result.bounds.height).toBeCloseTo(1.5, 1);
  }
});

test('reports impossible when no valid crop fits both subject and image at the requested ratio', () => {
  // Subject 50x10 in a 60x60 image; ratio=10 requires width=100 which exceeds imageWidth=60.
  expect(
    selectSmartCrop({
      imageWidth: 60,
      imageHeight: 60,
      subject: { x: 5, y: 25, width: 50, height: 10 },
      textBounds: [],
      ratio: 10,
    }),
  ).toEqual({ status: 'uncertain', reason: 'aspect-ratio-impossible' });
});

test('classifies product lettering vs external text using productTextBounds', () => {
  const subject = { x: 30, y: 30, width: 40, height: 40 };
  const productWord = { x: 35, y: 35, width: 10, height: 10 };
  const externalWord = { x: 5, y: 5, width: 15, height: 15 };
  const result = selectSmartCrop({
    imageWidth: 200,
    imageHeight: 200,
    subject,
    textBounds: [productWord, externalWord],
    productTextBounds: [productWord],
    ratio: 1,
  });
  // Should succeed: product text is classified, external text does not cause ambiguity.
  expect(result.status).toBe('selected');
});

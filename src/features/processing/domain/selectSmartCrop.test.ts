import { expect, test } from 'bun:test';

import { selectSmartCrop } from '../../../processing.js';

const subject = { x: 30, y: 30, width: 40, height: 40 };

test('selects a golden-ratio crop that preserves the subject and avoids external text', () => {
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
    bounds: { x: 28, y: 30, width: 65, height: 40 },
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

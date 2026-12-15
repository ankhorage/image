import { expect, test } from 'bun:test';

import { attachOcrObservations, createVisualGraph } from '../../../recognition.js';

test('attaches OCR text to the smallest containing visual region', () => {
  const graph = createVisualGraph(
    [
      { bounds: { height: 80, width: 180, x: 10, y: 10 } },
      { bounds: { height: 20, width: 60, x: 20, y: 20 } },
    ],
    200,
    100,
  );

  const attached = attachOcrObservations(graph, [
    { bounds: { height: 10, width: 40, x: 30, y: 25 }, confidence: 0.98, text: 'Button' },
  ]);

  expect(attached.root.children[0]?.children[0]?.text).toBe('Button');
  expect(graph.root.children[0]?.children[0]?.text).toBeUndefined();
});

test('preserves unmatched bounded OCR as grouped child evidence in reading order', () => {
  const graph = createVisualGraph([], 200, 200);

  const attached = attachOcrObservations(graph, [
    { bounds: { height: 14, width: 110, x: 45, y: 122 }, text: 'your decisions.' },
    { bounds: { height: 14, width: 140, x: 30, y: 82 }, text: 'Build a clearer' },
    { bounds: { height: 14, width: 124, x: 38, y: 102 }, text: 'understanding of' },
    { bounds: { height: 14, width: 90, x: 55, y: 170 }, text: 'Learn the rules' },
    { text: 'Unbounded fallback' },
  ]);

  expect(attached.root.text).toBe('Unbounded fallback');
  expect(attached.root.children).toEqual([
    {
      arrangement: 'none',
      bounds: { height: 54, width: 140, x: 30, y: 82 },
      children: [],
      id: 'ocr-001',
      repeated: false,
      text: 'Build a clearer understanding of your decisions.',
    },
    {
      arrangement: 'none',
      bounds: { height: 14, width: 90, x: 55, y: 170 },
      children: [],
      id: 'ocr-002',
      repeated: false,
      text: 'Learn the rules',
    },
  ]);
});

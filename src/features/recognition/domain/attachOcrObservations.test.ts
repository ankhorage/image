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

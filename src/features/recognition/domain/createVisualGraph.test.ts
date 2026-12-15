import { expect, test } from 'bun:test';

import { createVisualGraph } from '../../../recognition.js';

test('creates stable containment and arrangement evidence from contour regions', () => {
  const graph = createVisualGraph(
    [
      { bounds: { height: 80, width: 180, x: 10, y: 10 } },
      { bounds: { height: 20, width: 60, x: 20, y: 20 } },
      { bounds: { height: 20, width: 60, x: 100, y: 20 } },
    ],
    200,
    100,
  );

  expect(graph.root.children).toEqual([
    {
      arrangement: 'horizontal',
      bounds: { height: 80, width: 180, x: 10, y: 10 },
      children: [
        {
          arrangement: 'none',
          bounds: { height: 20, width: 60, x: 20, y: 20 },
          children: [],
          id: 'region-002',
          repeated: false,
        },
        {
          arrangement: 'none',
          bounds: { height: 20, width: 60, x: 100, y: 20 },
          children: [],
          id: 'region-003',
          repeated: false,
        },
      ],
      id: 'region-001',
      repeated: true,
    },
  ]);
});

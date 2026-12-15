import { expect, mock, test } from 'bun:test';

const recognize = mock(() =>
  Promise.resolve({
    data: {
      text: 'Hi there',
      confidence: 90,
      blocks: [
        {
          paragraphs: [
            {
              lines: [
                {
                  text: 'Hi there',
                  confidence: 91,
                  bbox: { x0: 10, x1: 110, y0: 20, y1: 40 },
                  words: [
                    { text: 'Hi', confidence: 95, bbox: { x0: 10, x1: 30, y0: 20, y1: 40 } },
                    { text: 'there', confidence: 88, bbox: { x0: 50, x1: 110, y0: 20, y1: 40 } },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  }),
);
const terminate = mock(() => Promise.resolve(undefined));
const setParameters = mock(() => Promise.resolve(undefined));

void mock.module('tesseract.js', () => ({
  default: {
    PSM: { AUTO: '3' },
    createWorker: () => Promise.resolve({ recognize, terminate, setParameters }),
  },
}));

const { recognizeTextAsync } = await import('./recognizeTextAsync.js');

test('requests structured block output and returns word and line boxes with confidence', async () => {
  const result = await recognizeTextAsync({ input: 'image.png' });
  expect(recognize).toHaveBeenCalledWith('image.png', {}, { blocks: true });
  expect(result.lines).toHaveLength(1);
  expect(result.lines[0]?.bounds).toEqual({ x: 10, y: 20, width: 100, height: 20 });
  expect(result.lines[0]?.confidence).toBe(91);
  expect(result.words.map((w) => [w.text, w.confidence, w.bounds])).toEqual([
    ['Hi', 95, { x: 10, y: 20, width: 20, height: 20 }],
    ['there', 88, { x: 50, y: 20, width: 60, height: 20 }],
  ]);
  expect(terminate).toHaveBeenCalledTimes(1);
});

test('terminates the worker when recognition fails', async () => {
  terminate.mockClear();
  recognize.mockRejectedValueOnce(new Error('boom'));
  const error = await recognizeTextAsync({ input: 'bad.png' }).catch((e: unknown) => e);
  expect(error).toEqual(new Error('boom'));
  expect(terminate).toHaveBeenCalledTimes(1);
});

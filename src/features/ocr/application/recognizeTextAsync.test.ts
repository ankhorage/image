import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, expect, mock, test } from 'bun:test';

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

const createWorker = mock((..._args: unknown[]) =>
  Promise.resolve({ recognize, terminate, setParameters }),
);

void mock.module('tesseract.js', () => ({
  default: {
    OEM: { LSTM_ONLY: 1 },
    PSM: { AUTO: '3', SINGLE_LINE: '7' },
    createWorker,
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

test('defaults to whole-image auto segmentation with the default worker', async () => {
  createWorker.mockClear();
  setParameters.mockClear();
  await recognizeTextAsync({ input: 'image.png', lang: 'deu' });
  expect(createWorker).toHaveBeenCalledWith('deu');
  expect(setParameters).toHaveBeenCalledWith({ tessedit_pageseg_mode: '3' });
});

const trainedDataDir = await mkdtemp(join(tmpdir(), 'ocr-tessdata-'));
await writeFile(join(trainedDataDir, 'eng.traineddata.gz'), 'data');
afterAll(() => rm(trainedDataDir, { recursive: true, force: true }));

test('loads trained data from an explicit local langPath', async () => {
  createWorker.mockClear();
  await recognizeTextAsync({ input: 'image.png', langPath: trainedDataDir });
  expect(createWorker).toHaveBeenCalledWith('eng', 1, {
    langPath: trainedDataDir,
    errorHandler: expect.any(Function) as unknown,
  });
});

test('rejects recoverably without creating a worker when local trained data is missing', async () => {
  createWorker.mockClear();
  const error = await recognizeTextAsync({
    input: 'image.png',
    langPath: join(trainedDataDir, 'missing'),
  }).catch((e: unknown) => e);
  expect(error).toBeInstanceOf(Error);
  expect((error as Error).message).toContain('OCR trained data is unavailable');
  expect(createWorker).not.toHaveBeenCalled();
});

test('rejects when any requested language lacks local trained data', async () => {
  createWorker.mockClear();
  const error = await recognizeTextAsync({
    input: 'image.png',
    lang: 'eng+deu',
    langPath: trainedDataDir,
  }).catch((e: unknown) => e);
  expect((error as Error).message).toContain('deu.traineddata.gz');
  expect(createWorker).not.toHaveBeenCalled();
});

test('turns a worker error reported through the error handler into a rejection', async () => {
  createWorker.mockImplementationOnce((...args: unknown[]) => {
    const options = args[2] as { errorHandler: (error: unknown) => void };
    options.errorHandler('Error: corrupt trained data');
    return new Promise(() => undefined);
  });
  const error = await recognizeTextAsync({ input: 'image.png', langPath: trainedDataDir }).catch(
    (e: unknown) => e,
  );
  expect(error).toEqual(new Error('Error: corrupt trained data'));
});

test('rejects a blank langPath before creating a worker', async () => {
  createWorker.mockClear();
  const error = await recognizeTextAsync({ input: 'image.png', langPath: '  ' }).catch(
    (e: unknown) => e,
  );
  expect(error).toEqual(new Error('OCR requires a non-empty local langPath.'));
  expect(createWorker).not.toHaveBeenCalled();
});

test('recognizes in-memory encoded bytes as a buffer', async () => {
  recognize.mockClear();
  await recognizeTextAsync({ input: new Uint8Array([1, 2, 3]) });
  const [image] = recognize.mock.calls[0] as unknown as [unknown];
  expect(Buffer.isBuffer(image)).toBe(true);
  expect([...(image as Buffer)]).toEqual([1, 2, 3]);
});

test('uses single-line page segmentation for regional mode', async () => {
  setParameters.mockClear();
  await recognizeTextAsync({ input: 'crop.png', mode: 'single-line' });
  expect(setParameters).toHaveBeenCalledWith({ tessedit_pageseg_mode: '7' });
});

import Tesseract from 'tesseract.js';

import type { OcrResult, OcrWord, RecognizeTextInput } from '../../../types/ocr.js';

/***
 * Run Tesseract OCR on an image file or in-memory encoded image bytes and return the recognized text with per-word bounding boxes
 * and confidence scores. An explicit `langPath` loads trained data from that local directory instead of the default source, and `mode`
 * selects whole-image (`auto`, the default) or single-line page segmentation. Explicitly requests structured block output so line and word boxes are populated. The worker is created and terminated per call to release resources correctly.
 */
export async function recognizeTextAsync(input: RecognizeTextInput): Promise<OcrResult> {
  const worker = await createWorkerAsync(input);
  try {
    await worker.setParameters({
      tessedit_pageseg_mode:
        input.mode === 'single-line' ? Tesseract.PSM.SINGLE_LINE : Tesseract.PSM.AUTO,
    });
    const image = typeof input.input === 'string' ? input.input : Buffer.from(input.input);
    // Structured block output (blocks, paragraphs, lines, words) is opt-in; PSM.AUTO alone omits it.
    const { data } = await worker.recognize(image, {}, { blocks: true });
    const lines = data.blocks?.flatMap((block) => block.paragraphs.flatMap((p) => p.lines)) ?? [];
    return {
      text: data.text,
      confidence: data.confidence,
      lines: lines.map((line) => ({
        text: line.text,
        confidence: line.confidence,
        bounds: {
          x: line.bbox.x0,
          y: line.bbox.y0,
          width: line.bbox.x1 - line.bbox.x0,
          height: line.bbox.y1 - line.bbox.y0,
        },
        words: line.words.map(toOcrWord),
      })),
      words: lines.flatMap((line) => line.words.map(toOcrWord)),
    };
  } finally {
    await worker.terminate();
  }
}

/*** Create a Tesseract worker, loading trained data from an explicit local directory when requested. */
async function createWorkerAsync(input: RecognizeTextInput): Promise<Tesseract.Worker> {
  const lang = input.lang ?? 'eng';
  if (input.langPath === undefined) return Tesseract.createWorker(lang);
  if (!input.langPath.trim()) {
    throw new Error('OCR requires a non-empty local langPath.');
  }
  return Tesseract.createWorker(lang, Tesseract.OEM.LSTM_ONLY, { langPath: input.langPath });
}

/*** Convert Tesseract's word geometry into the package's public OCR word value. */
function toOcrWord(word: Tesseract.Word): OcrWord {
  return {
    text: word.text,
    confidence: word.confidence,
    bounds: {
      x: word.bbox.x0,
      y: word.bbox.y0,
      width: word.bbox.x1 - word.bbox.x0,
      height: word.bbox.y1 - word.bbox.y0,
    },
  };
}

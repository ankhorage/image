import Tesseract from 'tesseract.js';

import type { OcrResult } from '../../../types/ocr.js';
import type { RecognizeTextInput } from '../../../types/ocr.js';

/***
 * Run Tesseract OCR on an image file and return the recognized text with per-word bounding boxes
 * and confidence scores. Explicitly requests structured block output so line and word boxes are populated. The worker is created and terminated per call to release resources correctly.
 */
export async function recognizeTextAsync(input: RecognizeTextInput): Promise<OcrResult> {
  const worker = await Tesseract.createWorker(input.lang ?? 'eng');
  try {
    await worker.setParameters({
      tessedit_pageseg_mode: Tesseract.PSM.AUTO,
    });
    // Structured block output (blocks, paragraphs, lines, words) is opt-in; PSM.AUTO alone omits it.
    const { data } = await worker.recognize(input.input, {}, { blocks: true });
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
        words: line.words.map((word) => ({
          text: word.text,
          confidence: word.confidence,
          bounds: {
            x: word.bbox.x0,
            y: word.bbox.y0,
            width: word.bbox.x1 - word.bbox.x0,
            height: word.bbox.y1 - word.bbox.y0,
          },
        })),
      })),
      words: lines.flatMap((line) =>
        line.words.map((word) => ({
          text: word.text,
          confidence: word.confidence,
          bounds: {
            x: word.bbox.x0,
            y: word.bbox.y0,
            width: word.bbox.x1 - word.bbox.x0,
            height: word.bbox.y1 - word.bbox.y0,
          },
        })),
      ),
    };
  } finally {
    await worker.terminate();
  }
}

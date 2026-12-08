import { recognizeTextAsync } from '../../features/ocr/application/recognizeTextAsync.js';
import { readOption, readPositional } from '../utils/argv.js';

/*** Run OCR on an image file and print the recognized text with bounding boxes as JSON. */
export const ocr = async (
  argv: readonly string[],
  writeStdout: (text: string) => void,
): Promise<void> => {
  const input = readPositional(argv);
  const lang = readOption(argv, '--lang');
  const result = await recognizeTextAsync({ input, lang });
  writeStdout(JSON.stringify(result, null, 2));
  writeStdout('\n');
};

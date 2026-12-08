import { cropImageAsync } from '../../features/processing/application/cropImageAsync.js';
import { smartCropImageAsync } from '../../features/processing/application/smartCropImageAsync.js';
import type { ContentAwareCropExclude, ContentAwareCropFocus } from '../../types/processing.js';
import { readOption, readPositional, readRequired, readRequiredInt } from '../utils/argv.js';

/***
 * Crop an image to explicit pixel coordinates or, with --focus, to a content-aware selection
 * derived from zero-shot detection and OCR.
 */
export const crop = async (
  argv: readonly string[],
  writeStdout: (text: string) => void,
): Promise<void> => {
  const input = readPositional(argv);
  const output = readRequired(argv, '--output');
  const focus = readOption(argv, '--focus') as ContentAwareCropFocus | undefined;
  if (focus !== undefined) {
    const labelsRaw = readOption(argv, '--labels');
    const labels = labelsRaw
      ? labelsRaw
          .split(',')
          .map((l) => l.trim())
          .filter(Boolean)
      : undefined;
    const ratioRaw = readOption(argv, '--ratio');
    const ratio =
      ratioRaw === 'golden' ? 'golden' : ratioRaw !== undefined ? Number(ratioRaw) : undefined;
    const excludeRaw = readOption(argv, '--exclude');
    const exclude =
      excludeRaw === 'external-text' ? ('external-text' as ContentAwareCropExclude) : undefined;
    const result = await smartCropImageAsync({ input, output, focus, labels, ratio, exclude });
    writeStdout(JSON.stringify(result, null, 2));
    writeStdout('\n');
    return;
  }
  const x = readRequiredInt(argv, '--x');
  const y = readRequiredInt(argv, '--y');
  const width = readRequiredInt(argv, '--width');
  const height = readRequiredInt(argv, '--height');
  await cropImageAsync({ input, output, x, y, width, height });
  writeStdout(JSON.stringify({ output, x, y, width, height }));
  writeStdout('\n');
};

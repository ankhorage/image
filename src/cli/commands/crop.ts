import { cropImageAsync } from '../../features/processing/application/cropImageAsync.js';
import { smartCropImageAsync } from '../../features/processing/application/smartCropImageAsync.js';

/***
 * Crop an image to explicit pixel coordinates or, with --smart, to a content-aware selection
 * derived from zero-shot detection and OCR.
 */
export const crop = async (
  argv: readonly string[],
  writeStdout: (text: string) => void,
): Promise<void> => {
  const input = readRequired(argv, '--input');
  const output = readRequired(argv, '--output');
  const smart = argv.includes('--smart');
  if (smart) {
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
    const result = await smartCropImageAsync({ input, output, labels, ratio });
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

/*** Read one required option value from the argv array. */
const readRequired = (argv: readonly string[], name: string): string => {
  const value = readOption(argv, name);
  if (!value) throw new Error(`IMAGE_OPTION_REQUIRED:${name}`);
  return value;
};

/*** Read one required integer option from the argv array. */
const readRequiredInt = (argv: readonly string[], name: string): number => {
  const value = Number(readRequired(argv, name));
  if (!Number.isSafeInteger(value)) throw new Error(`IMAGE_OPTION_INTEGER_REQUIRED:${name}`);
  return value;
};

/*** Read one optional flag value from the argv array. */
const readOption = (argv: readonly string[], name: string): string | undefined => {
  const index = argv.indexOf(name);
  if (index === -1) return undefined;
  const value = argv[index + 1];
  if (!value || value.startsWith('--')) throw new Error(`IMAGE_OPTION_VALUE_REQUIRED:${name}`);
  return value;
};

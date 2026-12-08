import { detectObjectsAsync } from '../../features/detection/application/detectObjectsAsync.js';

/*** Run zero-shot object detection on an image file and print detected objects as JSON. */
export const detect = async (
  argv: readonly string[],
  writeStdout: (text: string) => void,
): Promise<void> => {
  const input = readRequired(argv, '--input');
  const labelsRaw = readOption(argv, '--labels');
  const labels = labelsRaw
    ? labelsRaw
        .split(',')
        .map((l) => l.trim())
        .filter(Boolean)
    : ['product', 'object', 'item'];
  const result = await detectObjectsAsync({ input, labels });
  writeStdout(JSON.stringify(result, null, 2));
  writeStdout('\n');
};

/*** Read one required option value from the argv array. */
const readRequired = (argv: readonly string[], name: string): string => {
  const value = readOption(argv, name);
  if (!value) throw new Error(`IMAGE_OPTION_REQUIRED:${name}`);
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

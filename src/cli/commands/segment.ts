import { segmentImageAsync } from '../../features/segmentation/application/segmentImageAsync.js';

/*** Run image segmentation and print segment labels, scores, and bounding boxes as JSON. */
export const segment = async (
  argv: readonly string[],
  writeStdout: (text: string) => void,
): Promise<void> => {
  const input = readRequired(argv, '--input');
  const output = readOption(argv, '--output');
  const result = await segmentImageAsync({ input, output });
  const summary = {
    imageWidth: result.imageWidth,
    imageHeight: result.imageHeight,
    segments: result.segments.map(({ label, score, bounds, maskWidth, maskHeight }) => ({
      label,
      score,
      bounds,
      maskWidth,
      maskHeight,
    })),
  };
  writeStdout(JSON.stringify(summary, null, 2));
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

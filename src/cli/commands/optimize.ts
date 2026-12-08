import { optimizeImageAsync } from '../../features/processing/application/optimizeImageAsync.js';

/*** Optimize an image in its current format, writing the result to the output path. */
export const optimize = async (
  argv: readonly string[],
  writeStdout: (text: string) => void,
): Promise<void> => {
  const input = readRequired(argv, '--input');
  const output = readRequired(argv, '--output');
  const qualityRaw = readOption(argv, '--quality');
  const quality = qualityRaw !== undefined ? Number(qualityRaw) : undefined;
  const lossless = argv.includes('--lossless');
  await optimizeImageAsync({ input, output, quality, lossless });
  writeStdout(JSON.stringify({ output, quality, lossless }));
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

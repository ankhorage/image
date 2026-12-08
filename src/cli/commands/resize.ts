import { resizeImageAsync } from '../../features/processing/application/resizeImageAsync.js';
import type { ImageFit } from '../../types/processing.js';

/*** Resize an image to the requested dimensions, writing the result to the output path. */
export const resize = async (
  argv: readonly string[],
  writeStdout: (text: string) => void,
): Promise<void> => {
  const input = readRequired(argv, '--input');
  const output = readRequired(argv, '--output');
  const widthRaw = readOption(argv, '--width');
  const heightRaw = readOption(argv, '--height');
  const fit = readOption(argv, '--fit') as ImageFit | undefined;
  const withoutEnlargement = argv.includes('--no-enlarge');
  await resizeImageAsync({
    input,
    output,
    width: widthRaw !== undefined ? Number(widthRaw) : undefined,
    height: heightRaw !== undefined ? Number(heightRaw) : undefined,
    fit,
    withoutEnlargement,
  });
  writeStdout(JSON.stringify({ output, width: widthRaw, height: heightRaw, fit }));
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

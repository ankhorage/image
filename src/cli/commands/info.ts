import { getImageInfoAsync } from '../../features/processing/application/getImageInfoAsync.js';

/*** Print image metadata as JSON for the given source file. */
export const info = async (
  argv: readonly string[],
  writeStdout: (text: string) => void,
): Promise<void> => {
  const input = readRequired(argv, '--input');
  const result = await getImageInfoAsync(input);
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

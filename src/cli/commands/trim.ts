import { trimImageAsync } from '../../features/processing/application/trimImageAsync.js';

/*** Remove solid-color borders from an image, writing the trimmed result to the output path. */
export const trim = async (
  argv: readonly string[],
  writeStdout: (text: string) => void,
): Promise<void> => {
  const input = readRequired(argv, '--input');
  const output = readRequired(argv, '--output');
  await trimImageAsync({ input, output });
  writeStdout(JSON.stringify({ output }));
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

import { getImageInfoAsync } from '../../features/processing/application/getImageInfoAsync.js';
import { readPositional } from '../utils/argv.js';

/*** Print image metadata as JSON for the given source file. */
export const info = async (
  argv: readonly string[],
  writeStdout: (text: string) => void,
): Promise<void> => {
  const input = readPositional(argv);
  const result = await getImageInfoAsync(input);
  writeStdout(JSON.stringify(result, null, 2));
  writeStdout('\n');
};

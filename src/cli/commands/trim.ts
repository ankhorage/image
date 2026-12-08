import { trimImageAsync } from '../../features/processing/application/trimImageAsync.js';
import { readPositional, readRequired } from '../utils/argv.js';

/*** Remove solid-color borders from an image, writing the trimmed result to the output path. */
export const trim = async (
  argv: readonly string[],
  writeStdout: (text: string) => void,
): Promise<void> => {
  const input = readPositional(argv);
  const output = readRequired(argv, '--output');
  await trimImageAsync({ input, output });
  writeStdout(JSON.stringify({ output }));
  writeStdout('\n');
};

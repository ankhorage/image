import { removeBackgroundAsync } from '../../features/background/application/removeBackgroundAsync.js';
import { readPositional, readRequired } from '../utils/argv.js';

/*** Remove the background from an image, writing a PNG with transparency to the output path. */
export const removeBackground = async (
  argv: readonly string[],
  writeStdout: (text: string) => void,
): Promise<void> => {
  const input = readPositional(argv);
  const output = readRequired(argv, '--output');
  const result = await removeBackgroundAsync({ input, output });
  writeStdout(JSON.stringify(result, null, 2));
  writeStdout('\n');
};

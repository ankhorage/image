import { convertImageAsync } from '../../features/processing/application/convertImageAsync.js';
import type { ConvertInput } from '../../types/processing.js';
import { readOption, readPositional, readRequired } from '../utils/argv.js';

/*** Re-encode an image into the requested format, writing the result to the output path. */
export const convert = async (
  argv: readonly string[],
  writeStdout: (text: string) => void,
): Promise<void> => {
  const input = readPositional(argv);
  const output = readRequired(argv, '--output');
  const format = readRequired(argv, '--format') as ConvertInput['format'];
  const qualityRaw = readOption(argv, '--quality');
  const quality = qualityRaw !== undefined ? Number(qualityRaw) : undefined;
  await convertImageAsync({ input, output, format, quality });
  writeStdout(JSON.stringify({ output, format, quality }));
  writeStdout('\n');
};

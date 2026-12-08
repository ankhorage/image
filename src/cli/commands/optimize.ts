import { optimizeImageAsync } from '../../features/processing/application/optimizeImageAsync.js';
import { readOption, readPositional, readRequired } from '../utils/argv.js';

/*** Optimize an image in its current format, writing the result to the output path. */
export const optimize = async (
  argv: readonly string[],
  writeStdout: (text: string) => void,
): Promise<void> => {
  const input = readPositional(argv);
  const output = readRequired(argv, '--output');
  const qualityRaw = readOption(argv, '--quality');
  const quality = qualityRaw !== undefined ? Number(qualityRaw) : undefined;
  const lossless = argv.includes('--lossless');
  await optimizeImageAsync({ input, output, quality, lossless });
  writeStdout(JSON.stringify({ output, quality, lossless }));
  writeStdout('\n');
};

import { resizeImageAsync } from '../../features/processing/application/resizeImageAsync.js';
import type { ImageFit } from '../../types/processing.js';
import { readOption, readPositional, readRequired } from '../utils/argv.js';

/*** Resize an image to the requested dimensions, writing the result to the output path. */
export const resize = async (
  argv: readonly string[],
  writeStdout: (text: string) => void,
): Promise<void> => {
  const input = readPositional(argv);
  const output = readRequired(argv, '--output');
  const maxWidthRaw = readOption(argv, '--max-width');
  const maxHeightRaw = readOption(argv, '--max-height');
  const fit = readOption(argv, '--fit') as ImageFit | undefined;
  const withoutEnlargement = argv.includes('--no-enlarge');
  await resizeImageAsync({
    input,
    output,
    width: maxWidthRaw !== undefined ? Number(maxWidthRaw) : undefined,
    height: maxHeightRaw !== undefined ? Number(maxHeightRaw) : undefined,
    fit,
    withoutEnlargement,
  });
  writeStdout(JSON.stringify({ output, width: maxWidthRaw, height: maxHeightRaw, fit }));
  writeStdout('\n');
};

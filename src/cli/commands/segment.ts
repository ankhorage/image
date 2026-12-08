import { segmentImageAsync } from '../../features/segmentation/application/segmentImageAsync.js';
import { readOption, readPositional } from '../utils/argv.js';

/*** Run image segmentation and print segment labels, scores, bounding boxes, and base64-encoded masks as JSON. */
export const segment = async (
  argv: readonly string[],
  writeStdout: (text: string) => void,
): Promise<void> => {
  const input = readPositional(argv);
  const output = readOption(argv, '--output');
  const result = await segmentImageAsync({ input, output });
  const serialized = {
    imageWidth: result.imageWidth,
    imageHeight: result.imageHeight,
    segments: result.segments.map(({ label, score, bounds, mask, maskWidth, maskHeight }) => ({
      label,
      score,
      bounds,
      maskWidth,
      maskHeight,
      maskData: mask.toString('base64'),
    })),
  };
  writeStdout(JSON.stringify(serialized, null, 2));
  writeStdout('\n');
};

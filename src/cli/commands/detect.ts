import { detectObjectsAsync } from '../../features/detection/application/detectObjectsAsync.js';
import { readOption, readPositional } from '../utils/argv.js';

/*** Run zero-shot object detection on an image file and print detected objects as JSON. */
export const detect = async (
  argv: readonly string[],
  writeStdout: (text: string) => void,
): Promise<void> => {
  const input = readPositional(argv);
  const labelsRaw = readOption(argv, '--labels');
  const labels = labelsRaw
    ? labelsRaw
        .split(',')
        .map((l) => l.trim())
        .filter(Boolean)
    : ['product', 'object', 'item'];
  const result = await detectObjectsAsync({ input, labels });
  writeStdout(JSON.stringify(result, null, 2));
  writeStdout('\n');
};

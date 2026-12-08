import { createKnipConfig } from '@ankhorage/devtools/knip';

export default createKnipConfig({
  entry: [
    'src/index.ts',
    'src/processing.ts',
    'src/ocr.ts',
    'src/detection.ts',
    'src/segmentation.ts',
    'src/background.ts',
    'src/cli/index.ts',
    'eslint.config.mjs',
    '.prettierrc.js',
    'paradox.config.json',
  ],
});

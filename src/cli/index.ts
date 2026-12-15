import type { AnkhRuntimeCommandProvider } from '@ankhorage/ankh';

import packageJson from '../../package.json' with { type: 'json' };
import { CAPABILITIES } from '../capabilities/index.js';

import { convert } from './commands/convert.js';
import { crop } from './commands/crop.js';
import { detect } from './commands/detect.js';
import { info } from './commands/info.js';
import { ocr } from './commands/ocr.js';
import { optimize } from './commands/optimize.js';
import { removeBackground } from './commands/remove-background.js';
import { resize } from './commands/resize.js';
import { segment } from './commands/segment.js';
import { trim } from './commands/trim.js';

/*** Register image processing commands with canonical Ankh provider discovery. */
const provider = {
  capabilities: CAPABILITIES,
  category: 'image',
  commands: [
    {
      capability: 'image.info',
      path: ['info'],
      summary: 'Read image metadata including dimensions and format.',
    },
    {
      capability: 'image.ocr',
      path: ['ocr'],
      summary: 'Recognize text with bounding boxes and confidence scores.',
    },
    {
      capability: 'image.detect',
      path: ['detect'],
      summary: 'Run zero-shot object detection on an image.',
    },
    {
      capability: 'image.segment',
      path: ['segment'],
      summary: 'Segment an image into labeled regions with masks.',
    },
    {
      capability: 'image.crop',
      path: ['crop'],
      summary: 'Crop an image to explicit coordinates or a smart selection.',
    },
    {
      capability: 'image.resize',
      path: ['resize'],
      summary: 'Resize an image to the requested dimensions.',
    },
    {
      capability: 'image.trim',
      path: ['trim'],
      summary: 'Remove solid-color borders from all edges of an image.',
    },
    {
      capability: 'image.remove-background',
      path: ['remove-background'],
      summary: 'Remove the background and write a PNG with transparency.',
    },
    {
      capability: 'image.convert',
      path: ['convert'],
      summary: 'Re-encode an image into a different format.',
    },
    {
      capability: 'image.optimize',
      path: ['optimize'],
      summary: 'Optimize an image to minimize file size.',
    },
  ],
  handlers: [
    {
      handler: ({ argv, context }) => info(argv, context.writeStdout.bind(context)),
      path: ['info'],
    },
    { handler: ({ argv, context }) => ocr(argv, context.writeStdout.bind(context)), path: ['ocr'] },
    {
      handler: ({ argv, context }) => detect(argv, context.writeStdout.bind(context)),
      path: ['detect'],
    },
    {
      handler: ({ argv, context }) => segment(argv, context.writeStdout.bind(context)),
      path: ['segment'],
    },
    {
      handler: ({ argv, context }) => crop(argv, context.writeStdout.bind(context)),
      path: ['crop'],
    },
    {
      handler: ({ argv, context }) => resize(argv, context.writeStdout.bind(context)),
      path: ['resize'],
    },
    {
      handler: ({ argv, context }) => trim(argv, context.writeStdout.bind(context)),
      path: ['trim'],
    },
    {
      handler: ({ argv, context }) => removeBackground(argv, context.writeStdout.bind(context)),
      path: ['remove-background'],
    },
    {
      handler: ({ argv, context }) => convert(argv, context.writeStdout.bind(context)),
      path: ['convert'],
    },
    {
      handler: ({ argv, context }) => optimize(argv, context.writeStdout.bind(context)),
      path: ['optimize'],
    },
  ],
  id: 'image',
  version: packageJson.version,
} satisfies AnkhRuntimeCommandProvider;

export default provider;

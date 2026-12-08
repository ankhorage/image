import { describe, expect, test } from 'bun:test';

import { readOption, readPositional, readRequired, readRequiredInt } from './argv.js';

describe('readPositional', () => {
  test('returns the first argument as the input path', () => {
    expect(readPositional(['product.png', '--lang', 'eng'])).toBe('product.png');
  });

  test('throws when argv is empty', () => {
    expect(() => readPositional([])).toThrow('IMAGE_INPUT_REQUIRED');
  });

  test('throws when first argument is a flag', () => {
    expect(() => readPositional(['--lang', 'eng'])).toThrow('IMAGE_INPUT_REQUIRED');
  });
});

describe('readOption', () => {
  test('returns the value following the named flag', () => {
    expect(readOption(['product.png', '--lang', 'deu+eng'], '--lang')).toBe('deu+eng');
  });

  test('returns undefined when the flag is absent', () => {
    expect(readOption(['product.png'], '--lang')).toBeUndefined();
  });

  test('throws when flag has no following value', () => {
    expect(() => readOption(['--lang'], '--lang')).toThrow('IMAGE_OPTION_VALUE_REQUIRED:--lang');
  });

  test('throws when the next token is another flag', () => {
    expect(() => readOption(['--lang', '--json'], '--lang')).toThrow(
      'IMAGE_OPTION_VALUE_REQUIRED:--lang',
    );
  });
});

describe('readRequired', () => {
  test('returns the value when flag is present', () => {
    expect(readRequired(['--output', 'out.png'], '--output')).toBe('out.png');
  });

  test('throws when flag is absent', () => {
    expect(() => readRequired([], '--output')).toThrow('IMAGE_OPTION_REQUIRED:--output');
  });
});

describe('readRequiredInt', () => {
  test('returns a parsed integer', () => {
    expect(readRequiredInt(['--x', '100'], '--x')).toBe(100);
  });

  test('throws for a non-integer value', () => {
    expect(() => readRequiredInt(['--x', '1.5'], '--x')).toThrow(
      'IMAGE_OPTION_INTEGER_REQUIRED:--x',
    );
  });
});

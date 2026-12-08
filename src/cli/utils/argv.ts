/*** Read the first positional (non-flag) argument as the required input path. */
export const readPositional = (argv: readonly string[]): string => {
  const [value] = argv;
  if (!value || value.startsWith('--')) throw new Error('IMAGE_INPUT_REQUIRED');
  return value;
};

/*** Read one required option value from the argv array. */
export const readRequired = (argv: readonly string[], name: string): string => {
  const value = readOption(argv, name);
  if (!value) throw new Error(`IMAGE_OPTION_REQUIRED:${name}`);
  return value;
};

/*** Read one required integer option from the argv array. */
export const readRequiredInt = (argv: readonly string[], name: string): number => {
  const raw = readRequired(argv, name);
  const value = Number(raw);
  if (!Number.isSafeInteger(value)) throw new Error(`IMAGE_OPTION_INTEGER_REQUIRED:${name}`);
  return value;
};

/*** Read one optional flag value from the argv array. */
export const readOption = (argv: readonly string[], name: string): string | undefined => {
  const index = argv.indexOf(name);
  if (index === -1) return undefined;
  const value = argv[index + 1];
  if (!value || value.startsWith('--')) throw new Error(`IMAGE_OPTION_VALUE_REQUIRED:${name}`);
  return value;
};

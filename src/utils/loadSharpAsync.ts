import type sharp from 'sharp';

/*** Load the native Sharp runtime only when an image operation requires it. */
export async function loadSharpAsync(): Promise<typeof sharp> {
  const { default: loadedSharp } = await import('sharp');
  return loadedSharp;
}

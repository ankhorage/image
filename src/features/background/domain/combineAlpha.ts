/***
 * Combine an image's original alpha channel with a generated foreground mask using
 * `originalAlpha × maskAlpha / 255`, so transparent pixels stay transparent and partially
 * transparent pixels are attenuated proportionally.
 */
export function combineAlpha(original: Uint8Array, mask: Uint8Array): Buffer {
  return Buffer.from(
    original.map((alpha, index) => Math.round((alpha * (mask.at(index) ?? 0)) / 255)),
  );
}

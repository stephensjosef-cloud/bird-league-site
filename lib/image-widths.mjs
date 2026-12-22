// The widths every picture is made at. next.config.ts, lib/image-loader.ts and
// scripts/make-images.mjs all read this one list.
export const SMALL_WIDTHS = [48, 96, 256, 384];
export const LARGE_WIDTHS = [640, 1080];
export const IMAGE_WIDTHS = [...SMALL_WIDTHS, ...LARGE_WIDTHS];

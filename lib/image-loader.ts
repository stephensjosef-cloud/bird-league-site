// Tells next/image where each picture's resized copy is. The copies are made by
// scripts/make-images.mjs before the build, from the pictures in public/.
// A full address, such as a photo on Shopify's servers, is used as it is.

export default function imageLoader({ src, width }: { src: string; width: number }): string {
  return /^https?:/.test(src) ? src : `/_img${src}.${width}.webp`;
}

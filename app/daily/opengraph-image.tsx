import { ogCard, OG_CONTENT_TYPE, OG_SIZE } from '@/lib/og';

// The picture under a texted score. It is the same every day, so it is drawn
// once at build time and never gives the bird away.

export const alt = 'Which bird is this? The daily bird puzzle from Bird League.';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogCard({ eyebrow: 'Daily bird', title: 'Which bird is this?', lines: ['A new one every day. No account.'] });
}

import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from '@/lib/og';

export const alt = 'First Bird of 2027. What was yours? Add it to the map.';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogCard({
    eyebrow: 'January 1 to 7',
    title: 'First Bird of 2027',
    lines: ['What was the first bird you saw or heard?'],
    action: 'Add it to the map',
  });
}

import type { Metadata } from 'next';
import FirstBird from '@/components/FirstBird';

const title = 'First Bird of 2027';
const description = 'What was the first bird you saw or heard in 2027? Add it to the map of the US and Canada. No app or account needed.';

export const metadata: Metadata = {
  title: `${title} | Bird League`,
  description,
  alternates: { canonical: '/firstbird' },
  openGraph: { title, description, siteName: 'Bird League', type: 'website', url: '/firstbird' },
  twitter: { card: 'summary_large_image', title, description },
};

export default function FirstBirdPage() {
  return <FirstBird />;
}

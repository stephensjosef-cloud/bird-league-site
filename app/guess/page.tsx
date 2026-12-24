import type { Metadata } from 'next';
import GuessTheBird from '@/components/GuessTheBird';
import { RaceCorner } from '@/components/RaceBoard';
import SiteFrame from '@/components/SiteFrame';
import styles from './guess.module.css';

// birdleague.app/guess: name painted birds from close-ups, as many as you like,
// no account. The game is components/GuessTheBird.tsx. It was /daily for its
// first day, so scripts/cloudflare-assets.mjs sends that address here.

const description = 'Name painted birds from a close-up, then send a friend your score. Free, no account.';

export const metadata: Metadata = {
  title: 'Which bird is this? | Bird League',
  description,
  alternates: { canonical: '/guess' },
  openGraph: { title: 'Which bird is this?', description, siteName: 'Bird League', type: 'website', url: '/guess' },
  twitter: { card: 'summary_large_image', title: 'Which bird is this?', description },
};

export default function GuessPage() {
  return (
    <SiteFrame page="/guess">
      <main className={styles.main}>
        <h1 className={styles.title}>Which bird is this?</h1>
        <GuessTheBird />
        <RaceCorner />
      </main>
    </SiteFrame>
  );
}

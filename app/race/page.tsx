import type { Metadata } from 'next';
import Race from '@/components/Race';
import SiteFrame from '@/components/SiteFrame';
import styles from '../guess/guess.module.css';

// birdleague.app/race: name ten birds from the guessing game, fastest time wins.
// The race is components/Race.tsx. Its look is the game page's (app/guess).

const description = 'Name ten painted birds from close-ups. The fastest time wins. Free, no account.';

export const metadata: Metadata = {
  title: 'Name 10 birds, fast | Bird League',
  description,
  alternates: { canonical: '/race' },
  openGraph: { title: 'Name 10 birds, fast', description, siteName: 'Bird League', type: 'website', url: '/race' },
  twitter: { card: 'summary_large_image', title: 'Name 10 birds, fast', description },
};

export default function RacePage() {
  return (
    <SiteFrame page="/race">
      <main className={styles.main}>
        <Race />
      </main>
    </SiteFrame>
  );
}

import type { Metadata } from 'next';
import GamesList from '@/components/GamesList';
import SiteFrame from '@/components/SiteFrame';
import styles from './games.module.css';

// birdleague.app/games: every game on the site, one tap from any page's menu.
// A new game gets a card in components/GamesList.tsx and a line in lib/site-map.ts.

const description = 'Bird games you can play in your browser. Free, no account.';

export const metadata: Metadata = {
  title: 'Games | Bird League',
  description,
  alternates: { canonical: '/games' },
  openGraph: { title: 'Bird games', description, siteName: 'Bird League', type: 'website', url: '/games' },
  twitter: { card: 'summary_large_image', title: 'Bird games', description },
};

export default function GamesPage() {
  return (
    <SiteFrame page="/games">
      <main className={styles.main}>
        <h1 className={styles.title}>Games</h1>
        <p className={styles.sub}>Free, no account.</p>
        <GamesList />
      </main>
    </SiteFrame>
  );
}

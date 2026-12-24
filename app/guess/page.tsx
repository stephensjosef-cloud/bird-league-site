import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import GuessTheBird from '@/components/GuessTheBird';
import { RaceCorner } from '@/components/RaceBoard';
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
    <div className={styles.page}>
      <header className={styles.bar}>
        <Link href="/" className={styles.brand}>
          <Image src="/bird-league-logo.png" alt="" width={44} height={48} className={styles.logo} priority />
          <span>Bird League</span>
        </Link>
      </header>

      <main className={styles.main}>
        <h1 className={styles.title}>Which bird is this?</h1>
        <GuessTheBird />
        <RaceCorner />
      </main>

      <footer className={styles.footer}>
        <Link href="/">Bird League, the app</Link>
        <Link href="/support">Support</Link>
        <Link href="/privacy">Privacy Policy</Link>
        <Link href="/terms">Terms of Service</Link>
      </footer>
    </div>
  );
}

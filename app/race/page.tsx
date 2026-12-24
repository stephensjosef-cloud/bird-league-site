import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Race from '@/components/Race';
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
    <div className={styles.page}>
      <header className={styles.bar}>
        <Link href="/" className={styles.brand}>
          <Image src="/bird-league-logo.png" alt="" width={44} height={48} className={styles.logo} priority />
          <span>Bird League</span>
        </Link>
      </header>

      <main className={styles.main}>
        <Race />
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

import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import DailyBird from '@/components/DailyBird';
import styles from './daily.module.css';

// birdleague.app/daily: one bird a day, the same one for everyone, no account.
// The puzzle is components/DailyBird.tsx.

const description = 'A new bird every day. Name it from a close-up, then send a friend your score. Free, no account.';

export const metadata: Metadata = {
  title: 'Which bird is this? | Bird League',
  description,
  alternates: { canonical: '/daily' },
  openGraph: { title: 'Which bird is this?', description, siteName: 'Bird League', type: 'website', url: '/daily' },
  twitter: { card: 'summary_large_image', title: 'Which bird is this?', description },
};

export default function DailyPage() {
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
        <DailyBird />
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

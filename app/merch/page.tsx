import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { MERCH, merchStoreUrl } from '@/lib/merch';
import styles from './merch.module.css';

// birdleague.app/merch (MERCH-1): the G-rated way in to the Bird League shirts.
// Every shirt comes from the hand-picked list in lib/merch.ts and every store link goes to the Bird League collection.

const description = 'Bird shirts from Bird League: owls, northern shovelers, crows and pigeons. Printed to order in the US.';

export const metadata: Metadata = {
  title: 'Bird shirts | Bird League',
  description,
  alternates: { canonical: '/merch' },
  openGraph: { title: 'Bird League shirts', description, siteName: 'Bird League', type: 'website', url: '/merch' },
  twitter: { card: 'summary_large_image', title: 'Bird League shirts', description },
};

export default function MerchPage() {
  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <div className={styles.barInner}>
          <Link href="/" className={styles.brand}>
            <Image src="/bird-league-logo.png" alt="" width={44} height={48} className={styles.logo} priority />
            <span>Bird League</span>
          </Link>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.intro}>
          <h1 className={styles.title}>Bird shirts</h1>
          <p className={styles.sub}>
            Printed to order in the US and shipped in 3 to 7 business days. You choose your size and check out at
            ChuckleFits, our shirt shop.
          </p>
        </div>

        <ul className={styles.grid}>
          {MERCH.map((item, i) => (
            <li key={item.id}>
              <a href={merchStoreUrl(item.id)} className={styles.card}>
                <span className={styles.shot}>
                  <Image
                    src={`/merch/${item.id}.jpg`}
                    alt={item.alt}
                    width={900}
                    height={900}
                    sizes="(min-width: 960px) 340px, (min-width: 600px) 45vw, 92vw"
                    className={styles.img}
                    priority={i < 2}
                  />
                </span>
                <span className={styles.row}>
                  <span className={styles.name}>{item.name}</span>
                  <span className={styles.price}>
                    {item.from ? 'From ' : ''}${item.price}
                  </span>
                </span>
                <span className={styles.garment}>{item.garment}</span>
                <span className={styles.detail}>{item.detail}</span>
              </a>
            </li>
          ))}
        </ul>

        <p className={styles.shop}>
          <a href={merchStoreUrl('button')} className={`btn-cta-orange ${styles.button}`}>
            Choose a size at ChuckleFits
          </a>
        </p>
      </main>

      <footer className={styles.footer}>
        <nav className={styles.footerInner}>
          <Link href="/">Bird League, the app</Link>
          <Link href="/support">Support</Link>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Service</Link>
        </nav>
      </footer>
    </div>
  );
}

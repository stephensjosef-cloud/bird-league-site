import Image from 'next/image';
import type { ReactNode } from 'react';
import CopyrightYear from '@/components/CopyrightYear';
import { readInstallEnv } from '@/lib/install';
import { PARTS, partOf } from '@/lib/site-map';
import styles from './SiteFrame.module.css';

// The top and bottom of every page on birdleague.app: the same four words on a
// phone and on a computer, with the part you are in marked, and a footer that
// lists every page. What they link to is lib/site-map.ts.
//
// Invites and the two pages emails open go without it (OUTSIDE in
// lib/site-map.ts), but an invite that no longer works gets it, so it isn't a
// dead end.
//
// The links are plain <a>, not next/link. Cloudflare serves these pages as
// ready-made files, so next/link's own fetch only gets the same HTML back and
// loads the page a second time, and its prefetch would wake the server for /export.

type Props = {
  /** This page's address, such as /race. Leave it out on a page that isn't in the menu. */
  page?: string;
  /** Keeps the header in view while a long page scrolls. */
  sticky?: boolean;
  children: ReactNode;
};

/** On the home page its own links are jumps within the page, so /?ref=press keeps its ref. */
function from(page: string | undefined, href: string): string {
  if (page !== '/') return href;
  if (href === '/') return '#top';
  return href.startsWith('/#') ? href.slice(1) : href;
}

const current = (page: string | undefined, href: string) => (page === href ? ('page' as const) : undefined);

export default function SiteFrame({ page, sticky = false, children }: Props) {
  const here = page ? partOf(page) : undefined;
  const { appStoreLive, playLive } = readInstallEnv();
  return (
    <div className={styles.frame}>
      <header className={sticky ? `${styles.bar} ${styles.sticky}` : styles.bar}>
        <div className={styles.row}>
          <a href={from(page, '/')} className={styles.brand} aria-label="Bird League home">
            <Image src="/bird-league-logo.png" alt="" width={44} height={48} className={styles.logo} priority />
            <span className={styles.name}>
              <span>Bird</span> <span>League</span>
            </span>
          </a>
          <nav aria-label="Main" className={styles.nav}>
            {PARTS.map((part) => (
              <a
                key={part.href}
                href={from(page, part.href)}
                className={styles.word}
                aria-current={current(page, part.href) ?? (part === here ? 'true' : undefined)}
              >
                {part.label}
              </a>
            ))}
            {/* On a phone the words fill the row, and The app is one tap from the same buttons. */}
            {(appStoreLive || playLive) && (
              <a href={from(page, '/#top')} className={`btn-cta-orange ${styles.get}`}>
                Get the app
              </a>
            )}
          </nav>
        </div>
      </header>

      {children}

      <footer className={styles.footer}>
        <nav aria-label="All pages" className={styles.columns}>
          {PARTS.map((part) => (
            <ul key={part.href}>
              <li className={styles.head}>
                <a href={from(page, part.href)} aria-current={current(page, part.href)}>
                  {part.label}
                </a>
              </li>
              {part.pages.map((p) => (
                <li key={p.href}>
                  <a href={from(page, p.href)} aria-current={current(page, p.href)}>
                    {p.label}
                  </a>
                </li>
              ))}
            </ul>
          ))}
        </nav>
        <p className={styles.copyright}>
          <CopyrightYear />
        </p>
      </footer>
    </div>
  );
}

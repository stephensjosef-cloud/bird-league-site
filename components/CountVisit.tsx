'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BUTTONS, linkLabel, pageOf, sourceOf } from '@/lib/count';

// Tells the site's own counter that a page was opened or a button was pressed
// (SITE-COUNT-1). What it may say is in lib/count.ts. Each button counts once
// per page opening, so ten birds in a row are one "Guess a bird".
//
// To leave a phone or computer of our own out of the count, open
// birdleague.app/?count=off on it once. ?count=on puts it back.

const OFF = 'bl-count-off'; // in localStorage, only on a device that was left out
const CAME = 'bl-came'; // in sessionStorage: this visit already said where it came from

// A browser can refuse storage. Then the visit is counted and nothing is kept.
const read = (where: 'localStorage' | 'sessionStorage', key: string): boolean => {
  try {
    return window[where].getItem(key) !== null;
  } catch {
    return false;
  }
};
const write = (where: 'localStorage' | 'sessionStorage', key: string, on: boolean): void => {
  try {
    if (on) window[where].setItem(key, '1');
    else window[where].removeItem(key);
  } catch {}
};

function send(said: { page: string; from?: string; press?: string }): void {
  if (navigator.webdriver || read('localStorage', OFF)) return;
  try {
    // A beacon still arrives when the press opens another page.
    navigator.sendBeacon('/api/count', new Blob([JSON.stringify(said)], { type: 'application/json' }));
  } catch {} // counting never gets in the way of the page
}

export default function CountVisit() {
  const pathname = usePathname();
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get('count');
    if (asked !== 'off' && asked !== 'on') return;
    write('localStorage', OFF, asked === 'off');
    const shown = window.setTimeout(
      () => setNotice(asked === 'off' ? 'This device isn’t counted anymore.' : 'This device is counted again.'),
      0,
    );
    return () => window.clearTimeout(shown);
  }, []);

  useEffect(() => {
    const page = pageOf(pathname);
    const pressed = new Set<string>();
    const seen = () => {
      if (document.visibilityState !== 'visible') return; // a tab opened behind this one counts when it is looked at
      document.removeEventListener('visibilitychange', seen);
      const from = read('sessionStorage', CAME) ? null : sourceOf(window.location.search, document.referrer, window.location.hostname);
      write('sessionStorage', CAME, true);
      send(from === null ? { page } : { page, from });
    };
    const press = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>('a[href], button') : null;
      if (!target) return;
      const label =
        target instanceof HTMLAnchorElement ? linkLabel(target.href, window.location.href) : (target.dataset.count ?? null);
      if (label === null || pressed.has(label) || (target.dataset.count && !BUTTONS.includes(label))) return;
      pressed.add(label);
      send({ page, press: label });
    };
    document.addEventListener('visibilitychange', seen);
    document.addEventListener('click', press, true);
    seen();
    return () => {
      document.removeEventListener('visibilitychange', seen);
      document.removeEventListener('click', press, true);
    };
  }, [pathname]);

  if (!notice) return null;
  return (
    <p
      role="status"
      style={{
        position: 'fixed',
        left: 16,
        right: 16,
        bottom: 16,
        zIndex: 100,
        margin: '0 auto',
        maxWidth: 360,
        padding: '14px 18px',
        borderRadius: 14,
        background: '#1f3557',
        color: '#ffffff',
        fontWeight: 600,
        textAlign: 'center',
      }}
    >
      {notice}
    </p>
  );
}

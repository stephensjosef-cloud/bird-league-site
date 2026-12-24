import type { Metadata } from 'next';
import SiteFrame from '@/components/SiteFrame';
import { card, heading, sub, wrap } from '@/lib/open-in-app';

// Any address that isn't a page. The menu above and the footer below are the way out.

export const metadata: Metadata = { title: 'Page not found | Bird League' };

export default function NotFound() {
  return (
    <SiteFrame>
      <main style={{ ...wrap, minHeight: undefined }}>
        <div style={card}>
          <h1 style={{ ...heading, marginTop: 0 }}>There’s no page here</h1>
          <p style={sub}>Check the link, or pick a page from the menu.</p>
        </div>
      </main>
    </SiteFrame>
  );
}

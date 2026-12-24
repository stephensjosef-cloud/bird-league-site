import type { CSSProperties, ReactNode } from 'react';
import SiteFrame from '@/components/SiteFrame';

// Shared shell for the long-form document pages, /privacy, /terms and /support.
// The site's own menu and footer around it are components/SiteFrame.tsx.
//
// The body copy on those pages is legal text. It is mirrored from
// docs/privacy.html and docs/support.html in the bird-league-app repo, which is
// the source of record. See README.md. This component owns presentation only.
// Never edit wording here without editing docs/ in the app repo first.
//
// Styling follows the landing page's idiom: inline CSSProperties, brand navy
// #2c4a7c, coral #e8632a, ink #1a1a2e, muted #6b7280. Links inherit the global
// `a` rule in app/globals.css (navy, coral on hover).

export const legalStyles = {
  h2: {
    fontSize: 20,
    fontWeight: 700,
    margin: '36px 0 10px',
    color: '#2c4a7c',
    lineHeight: 1.3,
  } as CSSProperties,
  h3: {
    fontSize: 17,
    fontWeight: 700,
    margin: '22px 0 6px',
    color: '#1a1a2e',
    lineHeight: 1.3,
  } as CSSProperties,
  p: {
    margin: '0 0 14px',
    fontSize: 17,
    lineHeight: 1.6,
  } as CSSProperties,
  ul: {
    margin: '0 0 14px',
    paddingLeft: 22,
    fontSize: 17,
    lineHeight: 1.6,
  } as CSSProperties,
  li: { margin: '0 0 6px' } as CSSProperties,
  panel: {
    background: '#ffffff',
    border: '1px solid rgba(44,74,124,0.09)',
    borderRadius: 12,
    padding: '20px 22px',
    margin: '24px 0',
  } as CSSProperties,
  panelEmail: {
    margin: 0,
    fontSize: 20,
    fontWeight: 700,
  } as CSSProperties,
};

/** Each page's address, by its title, so the three legal pages need no change of their own. */
const ADDRESS: Record<string, string> = { 'Privacy Policy': '/privacy', 'Terms of Service': '/terms', Support: '/support' };

export default function LegalPage({
  title,
  meta,
  children,
  footer,
}: {
  title: string;
  meta: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <SiteFrame page={ADDRESS[title]} sticky>
      <div style={{ width: '100%', maxWidth: 680, margin: '0 auto', padding: '0 20px 64px', boxSizing: 'border-box' }}>
        <header
          style={{
            padding: '40px 0 24px',
            borderBottom: '3px solid #e8632a',
            marginBottom: 32,
          }}
        >
          <h1
            style={{
              fontSize: 'clamp(25px,6vw,30px)',
              lineHeight: 1.2,
              margin: '0 0 8px',
              color: '#2c4a7c',
              fontWeight: 800,
              letterSpacing: '-0.5px',
            }}
          >
            {title}
          </h1>
          <p style={{ fontSize: 15, color: '#6b7280', margin: 0 }}>{meta}</p>
        </header>

        <main>{children}</main>

        <footer
          style={{
            marginTop: 48,
            paddingTop: 20,
            borderTop: '1px solid rgba(44,74,124,0.09)',
            fontSize: 14,
            color: '#6b7280',
          }}
        >
          {footer}
        </footer>
      </div>
    </SiteFrame>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import CopyCode from '@/components/CopyCode';
import LocalKickoff from '@/components/LocalKickoff';
import { installLink, type InstallLink } from '@/lib/install';
import { recruiterFrom, withRecruiter } from '@/lib/recruiter';
import { loadLeagueInvite as load } from '@/lib/codes';
import AndroidLine from '@/components/AndroidLine';
import SiteFrame from '@/components/SiteFrame';

// The league invite landing page, birdleague.app/join/<CODE>.
//
// Built exactly like /d/[code] (the duel invite). On an iPhone with Bird
// League installed, iOS matches /join/* against the applinks entry served from
// app/.well-known/apple-app-site-association/route.ts and opens the app, so
// this page never renders there. It is for everyone ELSE: desktop, Android, a
// link preview pane, or an iPhone without the app. Joining needs a signed-in
// caller, and this page has no session, so it offers to open the app (custom
// scheme birdleague://join/<CODE>, carrying the link's ?by= on, see
// lib/recruiter.ts) or to get it.
//
// The data comes from get_league_invite_preview (JOIN-LINK-SERVER), called with
// the anon key. The kickoff time is formatted in the browser, in the viewer's
// own time zone, by components/LocalKickoff.tsx.
//
// Styling follows the duel page: inline CSSProperties, navy #2c4a7c, coral
// #bd4a17, ink #1a1a2e, muted #6b7280.

// Every install button goes where lib/install.ts says: the App Store once it is
// live, else TestFlight, else an email asking for an invite with the code in it.

export const dynamic = 'force-dynamic';

const wrap: CSSProperties = {
  minHeight: '100dvh',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '32px 20px',
  background: '#f7f9fc',
};
const card: CSSProperties = {
  width: '100%',
  maxWidth: 460,
  background: '#ffffff',
  border: '1px solid rgba(44,74,124,0.09)',
  borderRadius: 20,
  padding: '32px 28px',
  textAlign: 'center',
  boxShadow: '0 12px 40px rgba(44,74,124,0.08)',
};
const eyebrow: CSSProperties = {
  margin: 0,
  fontSize: 13,
  fontWeight: 700,
  letterSpacing: '1.4px',
  textTransform: 'uppercase',
  color: '#bd4a17',
  overflowWrap: 'anywhere',
};
const heading: CSSProperties = {
  margin: '14px 0 0',
  fontSize: 'clamp(26px,6vw,34px)',
  fontWeight: 800,
  letterSpacing: '-0.5px',
  color: '#1a1a2e',
  lineHeight: 1.2,
  overflowWrap: 'anywhere',
};
const sub: CSSProperties = {
  margin: '12px 0 0',
  fontSize: 17,
  lineHeight: 1.6,
  color: '#6b7280',
  overflowWrap: 'anywhere',
};
const count: CSSProperties = {
  margin: '20px 0 0',
  fontSize: 20,
  fontWeight: 700,
  color: '#2c4a7c',
};
const kickoff: CSSProperties = {
  margin: '8px 0 0',
  fontSize: 17,
  lineHeight: 1.6,
  color: '#1a1a2e',
};
const cta: CSSProperties = {
  display: 'block',
  margin: '28px 0 0',
  padding: '15px 20px',
  borderRadius: 12,
  background: '#bd4a17',
  color: '#ffffff',
  fontSize: 17,
  fontWeight: 700,
  textDecoration: 'none',
};
const ctaSecondary: CSSProperties = {
  display: 'block',
  margin: '12px 0 0',
  padding: '14px 20px',
  borderRadius: 12,
  background: '#ffffff',
  border: '2px solid #2c4a7c',
  color: '#2c4a7c',
  fontSize: 17,
  fontWeight: 700,
  textDecoration: 'none',
};
const codeLine: CSSProperties = {
  margin: '24px 0 0',
  fontSize: 28,
  fontWeight: 800,
  letterSpacing: '3px',
  color: '#2c4a7c',
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
};
const pasteLine: CSSProperties = {
  margin: '10px 0 0',
  fontSize: 15,
  lineHeight: 1.5,
  color: '#6b7280',
};
const footer: CSSProperties = {
  margin: '24px 0 0',
  fontSize: 14,
  color: '#6b7280',
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const { preview } = await load(code);
  const name = preview?.success ? preview.league_name : null;
  const replacement = preview?.status === 'replacement';

  const title = name
    ? replacement
      ? `Take over a seat in ${name} on Bird League`
      : `Join ${name} on Bird League`
    : 'A Bird League invite';
  const description = name
    ? replacement
      ? `You have been asked to take over a seat in ${name}. Open Bird League and enter this code to take over the seat.`
      : `You have been invited to ${name}. Log the birds you see and play a season against friends.`
    : 'Log the birds you see and play a season against friends.';

  return {
    title: `${title} | Bird League`,
    description,
    // The picture is app/join/[code]/opengraph-image.tsx, which Next adds to
    // both of these on its own.
    openGraph: { title, description, type: 'website' },
    twitter: { card: 'summary_large_image', title, description },
    // An invite link is private to whoever was sent it. Keep it out of search.
    robots: { index: false, follow: false },
  };
}

/** `menu` puts the site's menu around a dead end. A working invite has one thing to do, so it goes without. */
function Shell({ children, menu = false }: { children: React.ReactNode; menu?: boolean }) {
  if (menu) {
    return (
      <SiteFrame>
        <main style={{ ...wrap, minHeight: undefined }}>
          <div style={card}>{children}</div>
        </main>
      </SiteFrame>
    );
  }
  return (
    <main style={wrap}>
      <div style={card}>{children}</div>
      <p style={footer}>
        <Link href="/">Bird League</Link>
      </p>
    </main>
  );
}

function Closed({
  eyebrowText,
  title,
  body,
  install,
}: {
  eyebrowText: string;
  title: string;
  body?: string;
  install: InstallLink;
}) {
  return (
    <Shell menu>
      <p style={eyebrow}>{eyebrowText}</p>
      <h1 style={heading}>{title}</h1>
      {body && <p style={sub}>{body}</p>}
      <a style={cta} href={install.href}>
        {install.label}
      </a>
      <AndroidLine />
    </Shell>
  );
}

export default async function LeagueInvitePage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { code: raw } = await params;
  const by = recruiterFrom(await searchParams);
  const { code, preview } = await load(raw);

  // The lookup itself failed, which is different from a code nobody knows.
  if (!preview) {
    return (
      <Closed
        eyebrowText="Bird League"
        title="We cannot load this invite"
        body="We could not reach Bird League just now. Try the link again in a moment."
        install={installLink({ type: 'league', code })}
      />
    );
  }

  if (!code || !preview.success || preview.status === 'not_found') {
    return (
      <Closed
        eyebrowText="Bird League"
        title="This link is not a league invite."
        body="Check the link you were sent. Codes are eight characters long."
        install={installLink({ type: 'league', code: null })}
      />
    );
  }

  const name = preview.league_name ?? 'A Bird League league';
  const install = installLink(
    preview.status === 'replacement'
      ? { type: 'seat', code, leagueName: preview.league_name }
      : { type: 'league', code, leagueName: preview.league_name },
  );

  // BUGFIX-SERVER 8. What "Copy code" puts on the clipboard: the league code,
  // then the recruit code (the link's ?by=) when there is one. The app's first
  // screen reads either form, so the invite survives an App Store install.
  const copyText = by ? `${code} ${by}` : code;

  // FC-SERVER-1 part 8. A seat-replacement code from a commissioner, not an
  // invite code: the seat is taken inside the app with the code itself
  // (accept_replacement_invite needs a signed-in birder), so the page shows
  // the code and says where it goes.
  if (preview.status === 'replacement') {
    return (
      <Shell>
        <p style={eyebrow}>Seat in a league</p>
        <h1 style={heading}>{name}</h1>
        <p style={count}>{code}</p>
        <p style={sub}>Open Bird League and enter this code to take over the seat.</p>
        <CopyCode text={copyText} />
        <p style={pasteLine}>Open Bird League and paste it on the first screen.</p>
        <a style={cta} href={install.href}>
          {install.label}
        </a>
        <AndroidLine />
      </Shell>
    );
  }

  if (preview.status === 'started') {
    return <Closed eyebrowText={name} title="This league has already kicked off." install={install} />;
  }
  if (preview.status === 'finished') {
    return <Closed eyebrowText={name} title="This league has finished." install={install} />;
  }
  if (preview.status === 'full') {
    return <Closed eyebrowText={name} title="This league is full." install={install} />;
  }

  // signing_up or on_hold: the invite is open.
  const n = preview.member_count ?? 0;
  const max = preview.max_members;
  const birders = max != null ? `${n} of ${max} birders in` : `${n} ${n === 1 ? 'birder' : 'birders'} in`;

  return (
    <Shell>
      <p style={eyebrow}>League invite</p>
      <h1 style={heading}>{name}</h1>

      <p style={count}>{birders}</p>

      {preview.status === 'on_hold' ? (
        <p style={kickoff}>On hold</p>
      ) : preview.kickoff_at ? (
        <LocalKickoff iso={preview.kickoff_at} style={kickoff} />
      ) : null}

      {preview.commissioner_name && (
        <p style={sub}>Commissioner: {preview.commissioner_name}</p>
      )}

      <p style={codeLine}>{code}</p>
      <CopyCode text={copyText} />
      <p style={pasteLine}>Open Bird League and paste it on the first screen.</p>

      <a style={cta} href={withRecruiter(`birdleague://join/${encodeURIComponent(code)}`, by)}>
        Open in Bird League
      </a>
      <a style={ctaSecondary} href={install.href}>
        {install.label}
      </a>
      <AndroidLine />
    </Shell>
  );
}

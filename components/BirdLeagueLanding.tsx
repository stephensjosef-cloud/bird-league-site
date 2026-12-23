'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, type CSSProperties } from 'react';
import { ANDROID_SOON, appStoreUrl, installLink, LAUNCH_NOTICE, PLAY_LABEL, PLAY_URL, readInstallEnv } from '@/lib/install';

// The home page and the App Store marketing URL (SITE-LAUNCH-1).
//
// Two states, from NEXT_PUBLIC_APP_STORE_LIVE (lib/install.ts):
//   not "1": the hero shows LAUNCH_NOTICE, never a link, because the App Store
//            page answers 404 until Josef presses Release on Jan 1.
//   "1":     the hero and the menu show the App Store button.
// Flipping it needs a redeploy (Next inlines NEXT_PUBLIC_ values at build).
// Android has its own switch, NEXT_PUBLIC_PLAY_LIVE (SITE-ANDROID-1): until it
// is "1" the hero and menu say ANDROID_SOON; then a Google Play button. Every
// launch line names iPhone and Android (Josef, 2026-12-19).
//
// Colours are the app's own (constants/theme.ts in bird-league-app): navy
// #2c4a7c, deep navy #1f3557, coral #e8632a for marks, coralButton #bd4a17
// behind white button text (coral itself is 3.4:1 with white), gold #f0b429,
// ink #1a1a2e, and muted text #5b6270, which holds 4.5:1 on #f0f0f8 where
// #6b7280 does not. The hero sky is the share cards' and link previews' dusk.
//
// The pictures are the app's own art, resized into public/landing/ from
// bird-league-app: the five rarity-tier birds, the walkthrough icons and the
// winged champion's cup.

const CONTACT_EMAIL = 'birdleaguehq@gmail.com';

const NAVY = '#2c4a7c';
const NAVY_DEEP = '#1f3557';
const CORAL = '#e8632a';
const CORAL_BUTTON = '#bd4a17';
const GOLD = '#f0b429';
const INK = '#1a1a2e';
const MUTED = '#5b6270';
const PAPER = '#fafaff';
const PAPER_ALT = '#f0f0f8';
const BORDER = 'rgba(44,74,124,0.09)';

// Open League Season kicks off Jan 2 00:00 UTC (4 PM Pacific on Jan 1) and
// ends Jan 30 00:00 UTC. First Bird of 2027 runs to Jan 8 05:00 UTC (the App
// Store event's end). The kickoff band shows until the season ends, then
// goes away on its own.
const KICKOFF_AT = Date.UTC(2027, 0, 2, 0, 0);
const FIRST_BIRD_ENDS = Date.UTC(2027, 0, 8, 5, 0);
const SEASON_ENDS = Date.UTC(2027, 0, 30, 0, 0);
const NEW_YEARS_DAY_ENDS = Date.UTC(2027, 0, 2, 10, 0);

// Points per tier, from constants/bird-tiers.ts. The bars grow with them.
const TIERS: { name: string; points: number; src: string; w: number; h: number }[] = [
  { name: 'Common', points: 2, src: '/landing/tier-common.png', w: 471, h: 360 },
  { name: 'Fairly Common', points: 3, src: '/landing/tier-fairly-common.png', w: 274, h: 360 },
  { name: 'Uncommon', points: 4, src: '/landing/tier-uncommon.png', w: 336, h: 360 },
  { name: 'Rare', points: 6, src: '/landing/tier-rare.png', w: 207, h: 360 },
  { name: 'Elite', points: 9, src: '/landing/tier-elite.png', w: 404, h: 360 },
];

const STEPS: { title: string; body: string; src: string; w: number; h: number }[] = [
  {
    title: 'Spot it. Log it.',
    body:
      'Type its name, let ID Sound pick its song out of the air, or, if you are 18 or over, let ID Photo name it from a picture.',
    src: '/landing/step-camera.png',
    w: 313,
    h: 240,
  },
  {
    title: 'Pick your league',
    body:
      'If you are 18 or over, tap Play now on the Leagues tab to join the Open League for your area, where every bird you log counts. Or start a league with friends and draft your birds before kickoff.',
    src: '/landing/step-two-leagues.png',
    w: 305,
    h: 240,
  },
  {
    title: 'Win the week',
    body:
      'Each week is a head-to-head matchup, and the most points wins. Finish the season on top and the league’s trophy is yours.',
    src: '/landing/step-trophy.png',
    w: 286,
    h: 240,
  },
];

const BIRDER_TOOLS: { title: string; body: string; src: string; w: number; h: number; href?: string }[] = [
  {
    title: 'Life List',
    body: 'Every bird you log goes on your Life List, league or no league.',
    src: '/landing/step-journal.png',
    w: 318,
    h: 240,
  },
  {
    title: 'Look-alike check',
    body: 'When a bird you log has a look-alike reported near you this month, the app shows the mark that tells them apart.',
    src: '/landing/step-binoculars.png',
    w: 282,
    h: 240,
  },
  {
    title: 'Your patch',
    body: 'Set a patch near home and Bird League keeps a record of the regulars you see there.',
    src: '/landing/step-patch.png',
    w: 252,
    h: 240,
  },
  {
    title: 'Send it to eBird',
    body: 'Download your birds as a file eBird can import, at birdleague.app/export.',
    src: '/landing/step-clipboard.png',
    w: 188,
    h: 240,
    href: '/export',
  },
];

// App screenshots. Empty until the App Store screenshots are added: drop the
// PNGs in public/app-images/ and list each one here, for example
// { src: '/app-images/sound-id.png', alt: 'ID Sound naming a singing bird', w: 1290, h: 2796 }.
// The section shows as soon as the list has one.
const APP_IMAGES: { src: string; alt: string; w: number; h: number }[] = [];

const CONSERVATION: { name: string; host: string; href: string }[] = [
  { name: 'Audubon Society', host: 'audubon.org', href: 'https://www.audubon.org' },
  { name: 'Cornell Lab of Ornithology', host: 'birds.cornell.edu', href: 'https://www.birds.cornell.edu' },
  { name: 'eBird', host: 'ebird.org', href: 'https://ebird.org' },
  { name: 'American Bird Conservancy', host: 'abcbirds.org', href: 'https://abcbirds.org' },
];

const NAV_LINKS: { href: string; label: string }[] = [
  { href: '#how', label: 'How to play' },
  { href: '#birders', label: 'For birders' },
  { href: '/daily', label: 'Daily bird' },
  { href: '/merch', label: 'Shirts' },
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
];

const sectionHeading: CSSProperties = {
  margin: 0,
  fontSize: 'clamp(28px,6vw,40px)',
  fontWeight: 800,
  letterSpacing: '-0.5px',
  lineHeight: 1.1,
  color: INK,
  textWrap: 'balance',
};
const sectionSub: CSSProperties = { margin: 0, fontSize: 17, lineHeight: 1.6, color: MUTED, textWrap: 'pretty' };
const card: CSSProperties = {
  background: '#ffffff',
  border: `1px solid ${BORDER}`,
  borderRadius: 20,
  padding: 24,
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
};
const cardTitle: CSSProperties = { margin: 0, fontSize: 19, fontWeight: 700, color: INK };
const cardBody: CSSProperties = { margin: 0, fontSize: 15, lineHeight: 1.6, color: MUTED, textWrap: 'pretty' };
const buttonBase: CSSProperties = {
  display: 'inline-block',
  fontSize: 'clamp(15px,4.4vw,17px)',
  fontWeight: 700,
  whiteSpace: 'nowrap',
  padding: '16px 26px',
  borderRadius: 999,
  textAlign: 'center',
};
const hamburgerBar: CSSProperties = { display: 'block', width: 22, height: 2, borderRadius: 2, background: NAVY };

/** The dusk ridge under the hero, drawn in two layers like the share cards. */
function Ridge() {
  return (
    <svg
      viewBox="0 0 1440 160"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{ position: 'absolute', left: 0, right: 0, bottom: -1, width: '100%', height: 'clamp(70px,12vw,150px)' }}
    >
      <path
        d="M0 92 C 160 60 300 70 440 88 C 600 108 720 58 880 52 C 1040 46 1180 86 1300 80 C 1380 76 1420 66 1440 62 L1440 160 L0 160 Z"
        fill="#3a3f5c"
      />
      <path
        d="M0 122 C 200 104 340 112 520 124 C 700 136 860 100 1040 102 C 1220 104 1340 126 1440 118 L1440 160 L0 160 Z"
        fill={INK}
      />
    </svg>
  );
}

export default function BirdLeagueLanding() {
  const [isDesktop, setIsDesktop] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  const [ref, setRef] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 880px)');
    const onMq = () => {
      setIsDesktop(mq.matches);
      setMenuOpen((prev) => (mq.matches ? false : prev));
    };
    // The clock and the ?ref= are read once, after hydration, so the first
    // client render matches the page built on the server.
    const readPage = () => {
      setNow(Date.now());
      setRef(new URLSearchParams(window.location.search).get('ref'));
    };
    onMq();
    readPage();
    mq.addEventListener('change', onMq);
    return () => mq.removeEventListener('change', onMq);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            el.style.opacity = '1';
            el.style.transform = 'none';
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.12 },
    );
    const els = document.querySelectorAll<HTMLElement>('[data-fade]');
    els.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(18px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const isMobile = !isDesktop;
  const { appStoreLive: live, playLive } = readInstallEnv();
  const install = installLink({ type: 'home' }, 'Download on the App Store');
  const storeHref = appStoreUrl(ref);
  const openMenu = () => setMenuOpen(true);
  const closeMenu = () => setMenuOpen(false);

  // Before the first client render, `now` is null and the page reads as it
  // did at build time (December): the kickoff band shows, before kickoff.
  const t = now ?? 0;
  const showKickoff = t < SEASON_ENDS;
  const beforeKickoff = t < KICKOFF_AT;
  const showFirstBird = t < FIRST_BIRD_ENDS;
  // The New Year's Ten line reads until Jan 1 has ended everywhere in the US and Canada.
  const newYearsDay = t < NEW_YEARS_DAY_ENDS;
  const year = new Date(now ?? Date.UTC(2026, 11, 1)).getUTCFullYear();

  const storeButton = (style: CSSProperties, onClick?: () => void) => (
    <a
      href={storeHref}
      onClick={onClick}
      className="btn-cta-orange"
      style={{ ...buttonBase, background: CORAL_BUTTON, color: '#ffffff', ...style }}
    >
      {install.label}
    </a>
  );
  const playButton = (style: CSSProperties, onClick?: () => void) => (
    <a
      href={PLAY_URL}
      onClick={onClick}
      className="btn-cta-orange"
      style={{ ...buttonBase, background: CORAL_BUTTON, color: '#ffffff', ...style }}
    >
      {PLAY_LABEL}
    </a>
  );

  return (
    <div style={{ background: PAPER, color: INK, overflowX: 'hidden' }}>
      {/* Sticky nav */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: 'rgba(250,250,255,0.9)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: `1px solid ${BORDER}`,
        }}
      >
        <div
          style={{
            maxWidth: 1100,
            margin: '0 auto',
            padding: '0 20px',
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <a href="#top" style={{ display: 'flex', alignItems: 'center', gap: 10, color: INK }}>
            <Image
              src="/bird-league-logo.png"
              alt=""
              width={44}
              height={48}
              style={{ height: 40, width: 'auto' }}
              priority
            />
            <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.4px' }}>Bird League</span>
          </a>
          {isDesktop && (
            <nav style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
              {NAV_LINKS.map((l) => (
                <a key={l.href} href={l.href} style={{ fontSize: 15, fontWeight: 600, color: NAVY }}>
                  {l.label}
                </a>
              ))}
              {(live || playLive) && (
                <a
                  href="#top"
                  className="btn-cta-orange"
                  style={{ ...buttonBase, background: CORAL_BUTTON, color: '#ffffff', fontSize: 15, padding: '10px 22px' }}
                >
                  Get the app
                </a>
              )}
            </nav>
          )}
          {isMobile && (
            <button
              onClick={openMenu}
              aria-label="Open menu"
              style={{
                width: 44,
                height: 44,
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 5,
                padding: 0,
              }}
            >
              <span style={hamburgerBar} />
              <span style={hamburgerBar} />
              <span style={hamburgerBar} />
            </button>
          )}
        </div>
      </header>

      {/* Full-screen mobile menu */}
      {menuOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            background: PAPER,
            display: 'flex',
            flexDirection: 'column',
            padding: '0 24px 40px',
          }}
        >
          <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Image src="/bird-league-logo.png" alt="" width={44} height={48} style={{ height: 40, width: 'auto' }} />
              <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.4px' }}>Bird League</span>
            </span>
            <button
              onClick={closeMenu}
              aria-label="Close menu"
              style={{
                width: 44,
                height: 44,
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                position: 'relative',
                padding: 0,
              }}
            >
              <span
                style={{ ...hamburgerBar, position: 'absolute', left: 11, top: 21, transform: 'rotate(45deg)' }}
              />
              <span
                style={{ ...hamburgerBar, position: 'absolute', left: 11, top: 21, transform: 'rotate(-45deg)' }}
              />
            </button>
          </div>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 32 }}>
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={closeMenu}
                style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.5px', color: INK, padding: '12px 0' }}
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div style={{ marginTop: 'auto' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {live ? (
                storeButton({ display: 'block' }, closeMenu)
              ) : (
                <p style={{ margin: 0, textAlign: 'center', fontSize: 16, fontWeight: 700, color: NAVY }}>
                  {LAUNCH_NOTICE}
                </p>
              )}
              {playLive ? (
                playButton({ display: 'block' }, closeMenu)
              ) : (
                <p style={{ margin: 0, textAlign: 'center', fontSize: 15, color: MUTED }}>{ANDROID_SOON}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hero: the dusk sky */}
      <section
        id="top"
        style={{
          position: 'relative',
          background: `linear-gradient(180deg, ${NAVY_DEEP} 0%, ${NAVY} 52%, ${CORAL} 80%, ${GOLD} 94%)`,
          color: '#ffffff',
          padding: 'clamp(56px,11vw,104px) 24px 0',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            maxWidth: 760,
            margin: '0 auto',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
          }}
        >
          <span
            style={{
              fontSize: 'clamp(12px,3.4vw,13px)',
              fontWeight: 700,
              letterSpacing: '1.4px',
              textTransform: 'uppercase',
              color: GOLD,
              textWrap: 'balance',
            }}
          >
            {isDesktop ? (
              'iPhone and Android · US and Canada'
            ) : (
              <>
                <span style={{ display: 'block' }}>iPhone and Android</span>
                <span style={{ display: 'block' }}>US and Canada</span>
              </>
            )}
          </span>
          <h1
            style={{
              margin: 0,
              fontSize: 'clamp(32px,10vw,72px)',
              fontWeight: 800,
              letterSpacing: '-1px',
              lineHeight: 1.02,
              textWrap: 'balance',
            }}
          >
            Fantasy birding. Real birds.
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: 'clamp(18px,4.6vw,22px)',
              lineHeight: 1.5,
              color: 'rgba(255,255,255,0.88)',
              maxWidth: 540,
              textWrap: 'pretty',
            }}
          >
            Log the birds you see. Rarer birds score more. Every week is a head-to-head matchup in your league,
            and the most points wins.
          </p>
          <div
            style={{
              marginTop: 10,
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 14,
            }}
          >
            {live ? (
              storeButton({ boxShadow: '0 10px 28px rgba(0,0,0,0.25)' })
            ) : (
              <p
                style={{
                  margin: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                  padding: '4px 0',
                }}
              >
                <span style={{ fontSize: 15, fontWeight: 600, color: 'rgba(255,255,255,0.88)' }}>
                  iPhone: opens on the App Store{' '}
                </span>
                <span style={{ display: 'block', fontSize: 22, fontWeight: 800, letterSpacing: '-0.3px' }}>
                  Friday, January 1
                </span>
              </p>
            )}
            {playLive && playButton({ boxShadow: '0 10px 28px rgba(0,0,0,0.25)' })}
          </div>
          {!playLive && (
            <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'rgba(255,255,255,0.88)' }}>{ANDROID_SOON}</p>
          )}
        </div>

        {/* The logo rising like the sun behind the ridge */}
        <div
          aria-hidden="true"
          style={{
            position: 'relative',
            height: 'clamp(200px,34vw,330px)',
            margin: 'clamp(16px,4vw,40px) -24px 0',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: 'clamp(-40px,-4vw,-20px)',
              transform: 'translateX(-50%)',
              width: 'clamp(380px,70vw,760px)',
              aspectRatio: '1',
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(255,214,120,0.55) 0%, rgba(240,180,41,0.25) 30%, rgba(240,180,41,0) 62%)',
            }}
          />
          <Image
            src="/bird-league-logo.png"
            alt=""
            width={942}
            height={1018}
            priority
            style={{
              position: 'absolute',
              left: '50%',
              bottom: 'clamp(10px,3vw,40px)',
              transform: 'translateX(-50%)',
              height: 'clamp(190px,32vw,320px)',
              width: 'auto',
              filter: 'drop-shadow(0 10px 30px rgba(31,53,87,0.35))',
            }}
          />
          <Ridge />
        </div>
      </section>

      {/* The daily bird puzzle */}
      <section style={{ padding: '36px 20px 0', background: PAPER }}>
        <Link
          href="/daily"
          className="conservation-card"
          style={{
            ...card,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 18,
            maxWidth: 560,
            margin: '0 auto',
            padding: 14,
          }}
        >
          <Image
            src="/landing/daily-bird.jpg"
            alt=""
            width={480}
            height={480}
            style={{ width: 'clamp(112px,32vw,150px)', height: 'auto', flex: 'none', borderRadius: 12 }}
          />
          <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ ...cardTitle, lineHeight: 1.2 }}>Which bird is this?</span>
            <span style={{ ...cardBody, lineHeight: 1.45 }}>One painted bird a day. Name it from a close-up.</span>
            <span style={{ fontSize: 15, fontWeight: 700, color: CORAL_BUTTON }}>Play today’s bird</span>
          </span>
        </Link>
      </section>

      {/* What a bird is worth */}
      <section style={{ padding: 'clamp(64px,10vw,110px) 24px', background: PAPER }}>
        <div
          data-fade="1"
          style={{ maxWidth: 1000, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 36 }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 600 }}>
            <h2 style={sectionHeading}>What a bird is worth</h2>
            <p style={sectionSub}>
              Every species sits in a rarity tier, and the tier sets the score. The rare ones are worth more, but
              you have to find them first.
            </p>
          </div>
          <ol
            aria-label="Points for each rarity tier"
            style={{
              listStyle: 'none',
              margin: 0,
              padding: 0,
              display: 'grid',
              gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
              alignItems: 'end',
              width: '100%',
              maxWidth: 760,
              alignSelf: 'center',
              gap: 'clamp(6px,2vw,20px)',
            }}
          >
            {TIERS.map((tier, i) => {
              const top = i === TIERS.length - 1;
              return (
                <li key={tier.name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                  <Image
                    src={tier.src}
                    alt=""
                    width={tier.w}
                    height={tier.h}
                    style={{ width: 'auto', height: 'clamp(46px,11vw,104px)', maxWidth: '100%', objectFit: 'contain' }}
                  />
                  <div
                    style={{
                      width: '100%',
                      height: `calc(${tier.points} * clamp(14px,3.2vw,26px))`,
                      borderRadius: '12px 12px 4px 4px',
                      background: top ? GOLD : NAVY,
                      opacity: top ? 1 : 0.55 + i * 0.15,
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'center',
                      paddingTop: 8,
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        fontSize: 'clamp(18px,4.6vw,30px)',
                        fontWeight: 800,
                        color: top ? INK : '#ffffff',
                        lineHeight: 1,
                      }}
                    >
                      {tier.points}
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: 'clamp(11px,2.8vw,15px)',
                      fontWeight: 700,
                      color: INK,
                      textAlign: 'center',
                      lineHeight: 1.25,
                      height: '2.5em',
                    }}
                  >
                    {tier.name}
                    <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
                      , {tier.points} points
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* How to play */}
      <section id="how" style={{ padding: 'clamp(64px,10vw,110px) 24px', background: PAPER_ALT, scrollMarginTop: 64 }}>
        <div
          data-fade="1"
          style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 36 }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 560 }}>
            <h2 style={sectionHeading}>How to play</h2>
            <p style={sectionSub}>It works like fantasy football, with birds as the players.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            {STEPS.map((step, i) => (
              <div key={step.title} style={card}>
                <Image
                  src={step.src}
                  alt=""
                  width={step.w}
                  height={step.h}
                  style={{ height: 72, width: 'auto', alignSelf: 'flex-start' }}
                />
                <h3 style={cardTitle}>
                  <span style={{ color: CORAL_BUTTON, marginRight: 8 }}>{i + 1}.</span>
                  {step.title}
                </h3>
                <p style={cardBody}>{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* In the app */}
      {APP_IMAGES.length > 0 && (
        <section id="app-images" style={{ padding: 'clamp(64px,10vw,110px) 24px', background: PAPER }}>
          <div
            data-fade="1"
            style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 36 }}
          >
            <h2 style={sectionHeading}>In the app</h2>
            <div
              style={{
                display: 'flex',
                gap: 20,
                overflowX: 'auto',
                scrollSnapType: 'x mandatory',
                paddingBottom: 8,
                justifyContent: isDesktop ? 'center' : 'flex-start',
              }}
            >
              {APP_IMAGES.map((image) => (
                <Image
                  key={image.src}
                  src={image.src}
                  alt={image.alt}
                  width={image.w}
                  height={image.h}
                  style={{
                    flex: '0 0 auto',
                    width: 'clamp(200px,58vw,240px)',
                    height: 'auto',
                    borderRadius: 28,
                    border: `6px solid ${INK}`,
                    scrollSnapAlign: 'center',
                    boxShadow: '0 16px 40px rgba(31,53,87,0.18)',
                  }}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Kickoff: the January season and First Bird of 2027 */}
      {showKickoff && (
        <section style={{ padding: 'clamp(56px,9vw,96px) 24px', background: PAPER }}>
          <div data-fade="1" style={{ maxWidth: 1100, margin: '0 auto' }}>
            <div
              style={{
                position: 'relative',
                overflow: 'hidden',
                borderRadius: 28,
                background: `linear-gradient(160deg, ${NAVY_DEEP} 0%, ${NAVY} 70%, #3b5a8f 100%)`,
                color: '#ffffff',
                padding: 'clamp(28px,6vw,56px)',
                display: 'grid',
                gridTemplateColumns: isDesktop ? '1fr 240px' : '1fr',
                gap: 28,
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: '1.6px',
                    textTransform: 'uppercase',
                    color: GOLD,
                  }}
                >
                  {beforeKickoff ? 'Kickoff' : 'Season under way'}
                </span>
                <h2
                  style={{
                    margin: 0,
                    fontSize: 'clamp(26px,5.6vw,40px)',
                    fontWeight: 800,
                    letterSpacing: '-0.5px',
                    lineHeight: 1.12,
                    textWrap: 'balance',
                  }}
                >
                  {beforeKickoff
                    ? 'The Open League starts Friday, January 1 at 4 PM Pacific.'
                    : 'The January Open League season runs to January 29.'}
                </h2>
                <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6, color: 'rgba(255,255,255,0.86)', textWrap: 'pretty' }}>
                  {beforeKickoff
                    ? 'That is 7 PM Eastern. Four weeks, with a head-to-head matchup each week, in an Open League for your area.'
                    : 'Tap Play now on the Leagues tab to join the Open League for your area, with a head-to-head matchup each week.'}
                </p>
                {showFirstBird && (
                  <div
                    style={{
                      marginTop: 8,
                      padding: '18px 20px',
                      borderRadius: 16,
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.16)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    <span style={{ fontSize: 17, fontWeight: 700 }}>First bird of 2027</span>
                    <span style={{ fontSize: 15, lineHeight: 1.6, color: 'rgba(255,255,255,0.86)', textWrap: 'pretty' }}>
                      Log your first bird of the year and share its card.
                      {newYearsDay && ' Log 10 species on January 1 to earn the New Year’s Ten badge.'}
                    </span>
                    <Link
                      href="/firstbird"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        alignSelf: 'flex-start',
                        minHeight: 44,
                        fontSize: 15,
                        fontWeight: 700,
                        color: '#ffffff',
                        textDecoration: 'underline',
                        textUnderlineOffset: 3,
                      }}
                    >
                      Put it on the First Bird map
                    </Link>
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', justifyContent: 'center' }} aria-hidden="true">
                <Image
                  src="/landing/trophy-winged.png"
                  alt=""
                  width={308}
                  height={320}
                  style={{
                    width: 'auto',
                    height: isDesktop ? 220 : 150,
                    filter: 'drop-shadow(0 12px 28px rgba(0,0,0,0.35))',
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* For birders */}
      <section
        id="birders"
        style={{
          padding: 'clamp(64px,10vw,110px) 24px',
          background: showKickoff ? PAPER_ALT : PAPER,
          scrollMarginTop: 64,
        }}
      >
        <div
          data-fade="1"
          style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 36 }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 560 }}>
            <h2 style={sectionHeading}>For birders</h2>
            <p style={sectionSub}>The game sits on top of a real birding log.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16 }}>
            {BIRDER_TOOLS.map((tool) => (
              <div key={tool.title} style={card}>
                <Image src={tool.src} alt="" width={tool.w} height={tool.h} style={{ height: 56, width: 'auto', alignSelf: 'flex-start' }} />
                <h3 style={cardTitle}>{tool.title}</h3>
                <p style={cardBody}>
                  {tool.href ? (
                    <>
                      {tool.body.replace(/ at birdleague\.app\/export\.$/, ' at ')}
                      <Link href={tool.href} style={{ fontWeight: 600 }}>
                        birdleague.app/export
                      </Link>
                      .
                    </>
                  ) : (
                    tool.body
                  )}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" style={{ padding: 'clamp(64px,10vw,110px) 24px', scrollMarginTop: 64 }}>
        <div
          data-fade="1"
          style={{
            maxWidth: 680,
            margin: '0 auto',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            alignItems: 'center',
          }}
        >
          <h2 style={sectionHeading}>About</h2>
          <p style={{ margin: 0, fontSize: 18, lineHeight: 1.7, color: MUTED, textWrap: 'pretty' }}>
            Bird League is built by one birder who wanted fantasy football for birding. There is no company or
            investor behind it, just a person who spends Sunday mornings with binoculars.
          </p>
        </div>
      </section>

      {/* Conservation */}
      <section id="conservation" style={{ padding: 'clamp(64px,10vw,110px) 24px', background: PAPER_ALT }}>
        <div
          data-fade="1"
          style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 32 }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 560 }}>
            <h2 style={sectionHeading}>Conservation</h2>
            <p style={sectionSub}>
              Birding starts with caring about birds. These groups do the real work. Please support them.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16 }}>
            {CONSERVATION.map((c) => (
              <a
                key={c.href}
                href={c.href}
                target="_blank"
                rel="noopener noreferrer"
                className="conservation-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  background: '#ffffff',
                  border: `1px solid ${BORDER}`,
                  borderRadius: 12,
                  padding: '22px 24px',
                }}
              >
                <span style={{ fontSize: 16, fontWeight: 700, color: INK }}>{c.name}</span>
                <span style={{ fontSize: 14, color: MUTED }}>{c.host}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Chucklefits */}
      <section id="chucklefits" style={{ padding: 'clamp(64px,10vw,110px) 24px' }}>
        <div data-fade="1" style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div
            style={{
              background: NAVY,
              borderRadius: 24,
              padding: 'clamp(36px,7vw,64px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 20,
            }}
          >
            <span
              style={{ fontSize: 13, fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: GOLD }}
            >
              Chucklefits
            </span>
            <h2
              style={{
                margin: 0,
                fontSize: 'clamp(26px,5.5vw,36px)',
                fontWeight: 800,
                letterSpacing: '-0.5px',
                color: '#ffffff',
                maxWidth: 520,
                textWrap: 'pretty',
              }}
            >
              Bird League shirts
            </h2>
            {/* Our own shirts page, which opens Shopify's checkout and never a ChuckleFits
                store page (lib/merch-shop.ts). */}
            <Link
              href="/merch"
              className="btn-cta-orange"
              style={{ ...buttonBase, fontSize: 16, padding: '15px 32px', background: CORAL_BUTTON, color: '#ffffff' }}
            >
              See the shirts
            </Link>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section
        id="contact"
        style={{ padding: 'clamp(48px,8vw,90px) 24px clamp(80px,12vw,130px)', scrollMarginTop: 64 }}
      >
        <div
          data-fade="1"
          style={{
            maxWidth: 680,
            margin: '0 auto',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <h2 style={sectionHeading}>Say hello</h2>
          <p style={sectionSub}>Questions, bug reports, press and bird photos all go to the same inbox.</p>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="btn-cta-navy"
            style={{ ...buttonBase, marginTop: 8, fontSize: 16, padding: '15px 28px', background: NAVY, color: '#ffffff' }}
          >
            Email us
          </a>
          <span style={{ fontSize: 15, color: MUTED }}>{CONTACT_EMAIL}</span>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: `1px solid ${BORDER}`, padding: '40px 24px' }}>
        <div
          style={{
            maxWidth: 1100,
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Image src="/bird-league-logo.png" alt="" width={44} height={48} style={{ height: 30, width: 'auto' }} />
            <span style={{ fontSize: 14, color: MUTED }}>Copyright {year} Bird League</span>
          </span>
          <nav style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} style={{ fontSize: 14, fontWeight: 600, color: MUTED }}>
                {l.label}
              </a>
            ))}
            <Link href="/support" style={{ fontSize: 14, fontWeight: 600, color: MUTED }}>Support</Link>
            <Link href="/privacy" style={{ fontSize: 14, fontWeight: 600, color: MUTED }}>Privacy Policy</Link>
            <Link href="/terms" style={{ fontSize: 14, fontWeight: 600, color: MUTED }}>Terms of Service</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

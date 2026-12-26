// Where every "Get Bird League" and install button on this site goes.
//
// Bird League opens on the App Store on January 1. Its page has been up for
// pre-order since 2026-12-26, so the App Store link works already. This module is
// the one place that decides what an install button does until then, from
// environment variables set in Cloudflare:
//
//   NEXT_PUBLIC_APP_STORE_LIVE  "1" once the app is on the App Store. Then
//                               every button goes to the App Store.
//   NEXT_PUBLIC_TESTFLIGHT_URL  A public TestFlight link. Used while the
//                               App Store is not live, labelled "Join the beta
//                               on TestFlight".
//
// With neither set, a button opens an email to birdleaguehq@gmail.com asking
// for an invite, with the league or duel code already in the body so the
// person can be added by hand.
//
//   NEXT_PUBLIC_APP_STORE_PT    Optional. Replaces APP_STORE_PT below, the App
//                               Store provider token (pt=). Every App Store
//                               button carries it with a campaign (ct=): the
//                               ?ref= the visit came from, or the page's own
//                               name. App Analytics then counts downloads by
//                               channel (SITE-LAUNCH-1).
//
// Before launch, the home, Support and First Bird pages show a pre-order button
// with LAUNCH_NOTICE under it (PREORDER-1). Invite pages keep the invite email
// until the switch flips, because a person holding a three-day code cannot
// wait for launch.
//
// Both are NEXT_PUBLIC_ because the landing page is a client component and
// needs the same answer the server pages get. Next inlines them at build time,
// so changing either needs a redeploy. Each is read by its literal name below,
// which is what lets Next inline it.

export const APP_STORE_URL = 'https://apps.apple.com/app/id6778868680';
export const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.josef.birdleague';

// Android (SITE-ANDROID-1, Josef 2026-12-19: every launch line names iPhone and
// Android). NEXT_PUBLIC_PLAY_LIVE is "1" once Bird League is in production on
// Google Play; until then the site says Android is coming soon and never links
// the Play page, which answers "not found" before release.
export const PLAY_LABEL = 'Get it on Google Play';
export const ANDROID_SOON = 'Android: coming soon to Google Play';
export const INVITE_EMAIL = 'birdleaguehq@gmail.com';

/** The button on the home, Support and First Bird pages before launch, and the line that goes with it. */
export const PREORDER_LABEL = 'Pre-order on the App Store';
export const LAUNCH_NOTICE = 'iPhone: opens on the App Store Friday, January 1';

/** Josef's App Store provider token. It isn't a secret: it is in every campaign link Apple makes. */
const APP_STORE_PT = '129007568';

/** An App Store campaign name: what App Store Connect accepts, 30 characters at most. */
const CAMPAIGN_RE = /^[a-z0-9][a-z0-9-]{0,29}$/;

/**
 * The App Store link as a campaign link, named after the ?ref= the visit came
 * from (birdleague.app/?ref=press) or, without a good one, after the page. A
 * bad ref or token can never break the button.
 */
export function appStoreUrl(ref: string | null | undefined, page = 'website'): string {
  const pt = (process.env.NEXT_PUBLIC_APP_STORE_PT || APP_STORE_PT).trim();
  const named = (ref ?? '').trim().toLowerCase();
  const ct = CAMPAIGN_RE.test(named) ? named : page;
  if (!/^[0-9]{3,20}$/.test(pt) || !CAMPAIGN_RE.test(ct)) return APP_STORE_URL;
  return `https://apps.apple.com/app/apple-store/id6778868680?pt=${pt}&ct=${ct}&mt=8`;
}

export type InstallKind = 'app_store' | 'testflight' | 'invite';

export type InstallLink = {
  kind: InstallKind;
  href: string;
  label: string;
  /** True when the link opens a page on another site rather than an email. */
  external: boolean;
};

export type InstallContext =
  | { type: 'home' }
  | { type: 'support' }
  | { type: 'league'; code: string | null; leagueName?: string | null }
  | { type: 'seat'; code: string | null; leagueName?: string | null }
  | { type: 'duel'; code: string | null; challengerName?: string | null }
  | { type: 'clan'; clanName: string | null };

/** The settings, read once. Exported so a test can pass its own. */
export type InstallEnv = { appStoreLive: boolean; playLive: boolean; testflightUrl: string | null };

export function readInstallEnv(): InstallEnv {
  const live = process.env.NEXT_PUBLIC_APP_STORE_LIVE;
  const tf = process.env.NEXT_PUBLIC_TESTFLIGHT_URL;
  const play = process.env.NEXT_PUBLIC_PLAY_LIVE;
  return {
    appStoreLive: live === '1',
    playLive: play === '1',
    testflightUrl: tf && /^https:\/\//.test(tf.trim()) ? tf.trim() : null,
  };
}

function inviteBody(ctx: InstallContext): string {
  const lines = ['Hi, please add me to the Bird League beta.'];
  switch (ctx.type) {
    case 'league':
      if (ctx.code) {
        lines.push(
          ctx.leagueName
            ? `I was invited to ${ctx.leagueName}. The league code is ${ctx.code}.`
            : `I was invited to a league. The league code is ${ctx.code}.`,
        );
      }
      break;
    case 'seat':
      if (ctx.code) {
        lines.push(
          ctx.leagueName
            ? `I was asked to take over a seat in ${ctx.leagueName}. The code is ${ctx.code}.`
            : `I was asked to take over a seat in a league. The code is ${ctx.code}.`,
        );
      }
      break;
    case 'duel':
      if (ctx.code) {
        lines.push(
          ctx.challengerName
            ? `${ctx.challengerName} challenged me to a duel. The duel code is ${ctx.code}.`
            : `I was challenged to a duel. The duel code is ${ctx.code}.`,
        );
      }
      break;
    case 'clan':
      if (ctx.clanName) lines.push(`I was invited to join ${ctx.clanName}.`);
      break;
    default:
      break;
  }
  lines.push('', 'The email for my TestFlight invite (the one on my Apple ID): ');
  return lines.join('\n');
}

/**
 * The install link for a page. `appStoreLabel` is the wording used once the
 * app is live ("Get Bird League to accept" on a duel, say); before that the
 * label always says what the button really does.
 */
export function installLink(
  ctx: InstallContext,
  appStoreLabel = 'Get it on the App Store',
  env: InstallEnv = readInstallEnv(),
): InstallLink {
  if (env.appStoreLive) {
    return { kind: 'app_store', href: APP_STORE_URL, label: appStoreLabel, external: true };
  }
  if (env.testflightUrl) {
    return {
      kind: 'testflight',
      href: env.testflightUrl,
      label: 'Join the beta on TestFlight',
      external: true,
    };
  }
  const subject = encodeURIComponent('Bird League beta');
  const body = encodeURIComponent(inviteBody(ctx));
  return {
    kind: 'invite',
    href: `mailto:${INVITE_EMAIL}?subject=${subject}&body=${body}`,
    label: 'Ask for an invite',
    external: false,
  };
}

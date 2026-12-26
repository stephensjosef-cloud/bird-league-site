// What the site counts about itself (SITE-COUNT-1), and nothing else can be sent
// or stored: how many times a page was opened, which buttons were pressed, and
// what kind of link brought a visit here. Totals per day. No cookie, no number
// for a visitor, no address, and never the code in an invite link.
//
// components/CountVisit.tsx sends them, cloudflare/count.ts keeps them, and both
// go by the lists here. A new button gets counted by adding its label to BUTTONS
// and `data-count="<label>"` to the button. Links need nothing.

const PAGES = [
  'clan',
  'd',
  'export',
  'firstbird',
  'games',
  'guess',
  'join',
  'league',
  'merch',
  'pecking-order',
  'privacy',
  'race',
  'support',
  'terms',
];
const OTHER_PAGE = '/other';

/** The page an address belongs to, without the rest of it: /join/ABC123 is only /join. */
export function pageOf(pathname: string): string {
  const first = pathname.split('/')[1]?.toLowerCase() ?? '';
  if (first === '') return '/';
  return PAGES.includes(first) ? `/${first}` : OTHER_PAGE;
}

/** Links that leave the page, by where they go. */
const LINKS = ['App Store', 'Google Play', 'TestFlight', 'Ask for an invite', 'Email', 'Open in the app', 'Calendar', 'Another site'];

/** Buttons that aren't links. Each has `data-count="<label>"` on it. */
export const BUTTONS = [
  'Guess a bird',
  'Share a guess score',
  'Start a race',
  'Share a race time',
  'Add a first bird',
  'Share a first bird',
  'Put a shirt in the bag',
  'Shirt checkout',
  'Download for eBird',
];

/** What pressing a link counts as, or null for a jump within the page. */
export function linkLabel(href: string, here: string): string | null {
  let to: URL;
  let from: URL;
  try {
    from = new URL(here);
    to = new URL(href, from);
  } catch {
    return null;
  }
  if (to.protocol === 'birdleague:') return 'Open in the app';
  if (to.protocol === 'mailto:') return /[?&]subject=Bird(%20|\+)League(%20|\+)beta/i.test(to.search) ? 'Ask for an invite' : 'Email';
  if (to.protocol !== 'https:' && to.protocol !== 'http:') return null;
  if (to.origin === from.origin) {
    if (to.pathname.endsWith('.ics')) return 'Calendar';
    return to.pathname === from.pathname ? null : `Go to ${pageOf(to.pathname)}`;
  }
  if (to.hostname === 'apps.apple.com') return 'App Store';
  if (to.hostname === 'play.google.com') return 'Google Play';
  if (to.hostname === 'testflight.apple.com') return 'TestFlight';
  return 'Another site';
}

const PAGE_NAMES = ['/', ...PAGES.map((p) => `/${p}`), OTHER_PAGE];
const LABELS = new Set([...LINKS, ...BUTTONS, ...PAGE_NAMES.map((p) => `Go to ${p}`)]);

/** Where a visit came from, when the link itself didn't say. */
const SITES: [RegExp, string][] = [
  [/(^|\.)(chatgpt|openai|claude|perplexity|gemini)\./, 'An AI chat'],
  [/(^|\.)google\./, 'Google'],
  [/(^|\.)(bing|duckduckgo|yahoo|ecosia|brave|kagi|startpage)\./, 'Another search'],
  [/(^|\.)instagram\.com$/, 'Instagram'],
  [/(^|\.)(facebook|fb|messenger)\.(com|me)$/, 'Facebook'],
  [/(^|\.)threads\.(com|net)$/, 'Threads'],
  [/(^|\.)(reddit\.com|redd\.it)$|^com\.reddit\./, 'Reddit'],
  [/(^|\.)tiktok\.com$/, 'TikTok'],
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'],
  [/(^|\.)(x|twitter)\.com$|^t\.co$/, 'X'],
  [/(^|\.)bsky\.app$/, 'Bluesky'],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, 'LinkedIn'],
  [/(^|\.)discord(app)?\.com$/, 'Discord'],
  [/(^|\.)apple\.com$/, 'The App Store'],
  [/(^|\.)chucklefits\.com$/, 'ChuckleFits'],
];
const NO_LINK = 'No link'; // typed in, a text message, or an app that doesn't say
const OTHER_SITE = 'Another site';
const SOURCES = new Set([...SITES.map(([, name]) => name), NO_LINK, OTHER_SITE]);

/** The tag on a link Josef made, such as birdleague.app/?ref=reddit. */
const TAG = /^tag:[a-z0-9][a-z0-9_-]{0,29}$/;
export const isTag = (from: string): boolean => TAG.test(from);
export const OTHER_TAG = 'tag:other';

/** What brought a visit: the link's own tag, else the kind of site it was on. Null for a page of our own. */
export function sourceOf(search: string, referrer: string, hostname: string): string | null {
  const params = new URLSearchParams(search);
  const tag = `tag:${(params.get('ref') ?? params.get('utm_source') ?? '').trim().toLowerCase()}`;
  if (isTag(tag)) return tag;
  if (!referrer) return NO_LINK;
  let host: string;
  try {
    host = new URL(referrer).hostname;
  } catch {
    return OTHER_SITE;
  }
  if (host === hostname) return null;
  return SITES.find(([is]) => is.test(host))?.[1] ?? OTHER_SITE;
}

export type Kind = 'view' | 'from' | 'press';
export type Line = [kind: Kind, page: string, what: string];

/** The lines one message adds, or null when anything in it isn't on the lists above. */
export function linesOf(asked: unknown): Line[] | null {
  if (!asked || typeof asked !== 'object') return null;
  const { page, press, from } = asked as Record<string, unknown>;
  if (typeof page !== 'string' || !PAGE_NAMES.includes(page)) return null;
  if (press !== undefined) return typeof press === 'string' && LABELS.has(press) ? [['press', page, press]] : null;
  if (from === undefined) return [['view', page, '']];
  if (typeof from !== 'string' || !(SOURCES.has(from) || isTag(from))) return null;
  return [
    ['view', page, ''],
    ['from', page, from],
  ];
}

/** Programs that say what they are. Checked on arrival, never written down. */
export const isRobot = (agent: string): boolean =>
  agent === '' || /bot\b|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|monitor|curl|python|node/i.test(agent);

/** The day in California, as 20270101. */
export const dayIn = (now: number): number =>
  Number(new Date(now).toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' }).replaceAll('-', ''));

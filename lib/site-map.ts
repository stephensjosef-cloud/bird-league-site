// Every page a visitor can reach from the menu, in one list. The header shows
// the four parts of the site and the footer shows everything in them, on every
// page (components/SiteFrame.tsx), so a new page is added here and nowhere else.
// scripts/test-menu.mjs runs before every build and stops it if a page is in
// neither PARTS nor OUTSIDE, so nothing ships that a visitor can't find.
//
// The header stays at four words. They fit on one row of a small phone, so
// nothing hides behind a menu button. A new game goes in Games, on /games and
// in its list below; it doesn't become a fifth word.

export type Part = {
  label: string;
  href: string;
  /** What the footer lists under it. */
  pages: { label: string; href: string }[];
};

export const PARTS: Part[] = [
  {
    label: 'The app',
    href: '/',
    pages: [
      { label: 'How to play', href: '/#how' },
      { label: 'For birders', href: '/#birders' },
      { label: 'Send your birds to eBird', href: '/export' },
      { label: 'About', href: '/#about' },
    ],
  },
  {
    label: 'Games',
    href: '/games',
    pages: [
      { label: 'Guess the bird', href: '/guess' },
      { label: 'Race 10 birds', href: '/race' },
      { label: 'First Bird of 2027', href: '/firstbird' },
    ],
  },
  { label: 'Shirts', href: '/merch', pages: [] },
  {
    label: 'Support',
    href: '/support',
    pages: [
      { label: 'Contact', href: '/#contact' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
    ],
  },
];

/**
 * Pages left out of the menu on purpose. Each opens from a link someone was sent
 * and has one thing to do on it: accept the invite, or open the app.
 */
export const OUTSIDE = ['/d/[code]', '/join/[code]', '/clan/[key]', '/league/[id]', '/pecking-order'];

/** Pages in the menu that ask search engines to leave them out (robots in their page.tsx). */
const UNSEARCHED = ['/export'];

/** What app/sitemap.ts gives search engines: every page in the menu, once, without the spots on the home page. */
export const SEARCHABLE = PARTS.flatMap((part) => [part.href, ...part.pages.map((p) => p.href)]).filter(
  (href) => !href.includes('#') && !UNSEARCHED.includes(href),
);

/** Which part of the site a page is in, or undefined for a page outside the menu. */
export function partOf(page: string): Part | undefined {
  return PARTS.find((part) => part.href === page || part.pages.some((p) => p.href === page));
}

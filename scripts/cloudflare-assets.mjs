// Runs after `opennextjs-cloudflare build`. Copies every page Next.js finished
// at build time into the folder Cloudflare serves files from, so those pages are
// plain files there. See cloudflare/worker.ts for why.

import { cp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const APP = '.next/server/app';
const ASSETS = '.open-next/assets';

const headers = [
  // Same promise Vercel makes: browsers only ever use https here.
  '/*',
  '  Strict-Transport-Security: max-age=63072000',
  '/_next/static/*',
  '  Cache-Control: public,max-age=31536000,immutable',
  // The test address stays out of search results. cloudflare/worker.ts does the
  // same for the pages it answers.
  'https://:worker.:account.workers.dev/*',
  '  X-Robots-Tag: noindex',
];
const { routes } = JSON.parse(await readFile('.next/prerender-manifest.json', 'utf8'));
const pages = [];

for (const [route, info] of Object.entries(routes)) {
  if (route.startsWith('/_')) continue; // the error pages, which the server answers with their own status
  if (info.initialRevalidateSeconds !== false) continue; // a page that refreshes itself stays on the server
  const name = route === '/' ? '/index' : route;
  if (info.initialHeaders) {
    // A finished file rather than a page, such as the home preview picture.
    await cp(join(APP, `${name}.body`), join(ASSETS, name));
    headers.push(route, `  Content-Type: ${info.initialHeaders['content-type']}`);
  } else {
    await cp(join(APP, `${name}.html`), join(ASSETS, `${name}.html`));
    headers.push(route, '  Content-Type: text/html; charset=utf-8');
  }
  pages.push(route);
}

const redirects = [
  // Addresses people guess for the shirts page when they hear it out loud.
  ...['/shirts', '/shirt', '/shop', '/store'].map((from) => `${from} /merch 302`),
  // And for the games and for help.
  ...['/game', '/play'].map((from) => `${from} /games 302`),
  ...['/help', '/contact'].map((from) => `${from} /support 302`),
  // The bird game's first address, already in links people sent. It moved for good.
  '/daily /guess 301',
  '/daily/* /guess/:splat 301',
];
await writeFile(join(ASSETS, '_redirects'), `${redirects.join('\n')}\n`);

await writeFile(join(ASSETS, '_headers'), `${headers.join('\n')}\n`);
console.log(`Ready-made on Cloudflare: ${pages.join(' ')}`);

// Proves that a visitor can find every page on the site. It runs before every
// build (npm run test:menu on its own), and stops it when:
//
//   a page is in neither the menu nor the list of pages left out on purpose,
//   the menu links to a page, or a spot on the home page, that isn't there,
//   a page in the menu doesn't carry the menu, or carries the wrong address,
//   the list for search engines names a page that asks to stay out of search.
//
// It reads lib/site-map.ts as text, so it runs on any version of Node.

import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const files = async (dir) => (await readdir(new URL(`../${dir}`, import.meta.url), { recursive: true })).map((f) => f.replaceAll('\\', '/'));

const map = await read('lib/site-map.ts');
const inMenu = [...map.matchAll(/href: '([^']+)'/g)].map((m) => m[1]);
const outside = [...map.match(/OUTSIDE = \[([^\]]*(?:\[[^\]]*\][^\]]*)*)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
assert.ok(inMenu.length > 4 && outside.length > 0, 'lib/site-map.ts reads differently than this test expects');
assert.equal(new Set(inMenu).size, inMenu.length, 'the menu links to the same place twice');

const pages = (await files('app')).filter((f) => /(^|\/)page\.tsx$/.test(f)).map((f) => `/${f.replace(/\/?page\.tsx$/, '')}`);
for (const page of pages) {
  assert.ok(inMenu.includes(page) !== outside.includes(page), `${page} has to be in PARTS or in OUTSIDE in lib/site-map.ts`);
}
for (const page of outside) assert.ok(pages.includes(page), `${page} is in OUTSIDE and isn't a page`);

const home = await read('components/BirdLeagueLanding.tsx');
for (const href of inMenu) {
  const [page, spot] = href.split('#');
  assert.ok(pages.includes(page), `the menu links to ${href}, and ${page} isn't a page`);
  if (spot) assert.ok(home.includes(`id="${spot}"`), `the menu links to ${href}, and the home page has no id="${spot}"`);
}

// The list for search engines and what each page asks of them say the same.
const unsearched = [...map.match(/UNSEARCHED = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
for (const page of inMenu.filter((href) => !href.includes('#'))) {
  const hidden = /robots: \{ index: false/.test(await read(`app${page === '/' ? '' : page}/page.tsx`));
  assert.equal(unsearched.includes(page), hidden, `${page} ${hidden ? 'stays out of search and has to be' : 'is open to search and can not be'} in UNSEARCHED in lib/site-map.ts`);
}

// Which address each page tells the menu it is.
const sources = await Promise.all(
  [...(await files('app')).map((f) => `app/${f}`), ...(await files('components')).map((f) => `components/${f}`)].filter((f) => f.endsWith('.tsx')).map(read),
);
const legal = [...(await read('components/LegalPage.tsx')).match(/ADDRESS[^{]*\{([^}]*)\}/)[1].matchAll(/'(\/[^']*)'/g)].map((m) => m[1]);
const framed = [...sources.flatMap((s) => [...s.matchAll(/<SiteFrame page="([^"]+)"/g)].map((m) => m[1])), ...legal];
assert.deepEqual(framed.sort(), inMenu.filter((href) => !href.includes('#')).sort(), 'the pages that carry the menu');

console.log(`Menu: ${pages.length} pages, ${pages.length - outside.length} in it and ${outside.length} left out on purpose`);

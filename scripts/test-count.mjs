// Checks the site's own counter: what it may count, and with an address, the count behind it.
//
//   npm run test:count
//   npm run cf:build && npx wrangler dev --host localhost    (then, in another terminal)
//   npm run test:count -- http://localhost:8787
//
// The second kind adds to the practice count (localhost or the workers.dev address)
// and refuses the real one.

import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { BUTTONS, dayIn, isRobot, linesOf, linkLabel, pageOf, sourceOf } from '../lib/count.ts';

// An address is only ever its page.
for (const [address, page] of [
  ['/', '/'],
  ['', '/'],
  ['/race', '/race'],
  ['/Join/ABC123', '/join'],
  ['/d/XYZ789/opengraph-image', '/d'],
  ['/clan/red-tails', '/clan'],
  ['/someone@example.com', '/other'],
]) {
  assert.equal(pageOf(address), page);
}
// Every page in the app folder has a name of its own.
const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const files = async (dir) => (await readdir(new URL(`../${dir}`, import.meta.url), { recursive: true })).map((f) => f.replaceAll('\\', '/'));
for (const file of (await files('app')).filter((f) => /(^|\/)page\.tsx$/.test(f))) {
  assert.notEqual(pageOf(`/${file.replace(/\/?page\.tsx$/, '')}`), '/other', `app/${file} needs its name in PAGES in lib/count.ts`);
}
// Every counted button is on the list, and every label on the list is on a button.
const marked = new Set();
for (const file of (await files('components')).filter((f) => f.endsWith('.tsx'))) {
  for (const [, label] of (await read(`components/${file}`)).matchAll(/data-count="([^"]+)"/g)) marked.add(label);
}
assert.deepEqual([...marked].sort(), [...BUTTONS].sort());

const here = 'https://birdleague.app/join/ABC123';
for (const [href, label] of [
  ['https://apps.apple.com/app/apple-store/id6778868680?pt=1&ct=x&mt=8', 'App Store'],
  ['https://play.google.com/store/apps/details?id=com.josef.birdleague', 'Google Play'],
  ['mailto:a@example.com?subject=Bird%20League%20beta&body=ABC123', 'Ask for an invite'],
  ['mailto:a@example.com', 'Email'],
  ['birdleague://join/ABC123', 'Open in the app'],
  ['https://birdleague.app/first-bird-2027.ics', 'Calendar'],
  ['/d/SECRET', 'Go to /d'],
  ['/', 'Go to /'],
  ['#top', null],
  ['javascript:void 0', null],
  ['https://ebird.org/x', 'Another site'],
]) {
  assert.equal(linkLabel(href, here), label, href);
  if (label) assert.deepEqual(linesOf({ page: '/join', press: label }), [['press', '/join', label]]);
}

for (const [search, referrer, source] of [
  ['', '', 'No link'],
  ['?ref=Reddit', 'https://www.google.com/', 'tag:reddit'],
  ['?utm_source=ig', '', 'tag:ig'],
  ['?ref=someone@example.com', '', 'No link'],
  [`?ref=${'x'.repeat(31)}`, '', 'No link'],
  ['', 'https://birdleague.app/', null],
  ['', 'https://www.google.co.uk/', 'Google'],
  ['', 'android-app://com.google.android.googlequicksearchbox/', 'Google'],
  ['', 'https://gemini.google.com/', 'An AI chat'],
  ['', 'https://l.instagram.com/', 'Instagram'],
  ['', 'https://old.reddit.com/r/birding', 'Reddit'],
  ['', 'https://t.co/', 'X'],
  ['', 'https://notreddit.com/', 'Another site'],
]) {
  assert.equal(sourceOf(search, referrer, 'birdleague.app'), source, `${search} ${referrer}`);
  if (source) assert.deepEqual(linesOf({ page: '/', from: source }), [['view', '/', ''], ['from', '/', source]]);
}

for (const no of [null, 7, [], {}, { page: '/join/ABC123' }, { page: '/', press: 'hello' }, { page: '/', from: 'hello' }, { page: '/', from: 'tag:' }, { page: '/', press: null }]) {
  assert.equal(linesOf(no), null, JSON.stringify(no));
}
assert.deepEqual(linesOf({ page: '/race' }), [['view', '/race', '']]);

const PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1';
assert.equal(isRobot(PHONE), false);
for (const robot of ['', 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 'curl/8.5', 'facebookexternalhit/1.1']) {
  assert.equal(isRobot(robot), true, robot);
}
assert.equal(dayIn(Date.UTC(2027, 0, 1, 7, 59)), 20261231);
assert.equal(dayIn(Date.UTC(2027, 0, 1, 8, 0)), 20270101);
console.log('The rules hold.');

const site = process.argv[2];
if (!site) process.exit(0);

const { hostname, origin } = new URL(site);
if (hostname !== 'localhost' && !hostname.endsWith('.workers.dev')) {
  console.error(`${hostname} is not a practice address. Nothing was sent.`);
  process.exit(1);
}
let failed = 0;
const say = (name, ok, detail) => {
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` ${JSON.stringify(detail)}`}`);
};
const post = (body, headers = {}) =>
  fetch(`${origin}/api/count`, {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', 'User-Agent': PHONE, ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
const totals = async () => {
  const { totals: rows } = await (await fetch(`${origin}/api/count`)).json();
  return new Map(rows.map(({ day, kind, page, what, n }) => [[day, kind, page, what].join(' '), n]));
};
const today = dayIn(Date.now());
const added = (before, after) =>
  Object.fromEntries([...after].map(([key, n]) => [key.replace(`${today} `, ''), n - (before.get(key) ?? 0)]).filter(([, n]) => n));

let before = await totals();
const sent = await Promise.all([
  post({ page: '/', from: 'Google' }),
  post({ page: '/', from: 'tag:reddit' }),
  post({ page: '/race' }),
  post({ page: '/', press: 'App Store' }),
  post({ page: '/', press: 'App Store' }),
]);
say('five messages are taken', sent.every((a) => a.status === 204), sent.map((a) => a.status));
let more = added(before, await totals());
say(
  'and add up',
  JSON.stringify(Object.entries(more).sort()) ===
    JSON.stringify(Object.entries({ 'view / ': 2, 'view /race ': 1, 'press / App Store': 2, 'from / Google': 1, 'from / tag:reddit': 1 }).sort()),
  more,
);

before = await totals();
for (const [what, body, headers, status] of [
  ['another site', { page: '/' }, { Origin: 'https://example.com' }, 403],
  ['a plain form post', { page: '/' }, { 'Content-Type': 'text/plain' }, 415],
  ['not JSON', 'page=/', {}, 400],
  ['a page that is not on the list', { page: '/join/ABC123' }, {}, 400],
  ['a made-up button', { page: '/', press: 'x' }, {}, 400],
  ['a very long message', { page: '/', from: 'x'.repeat(900) }, {}, 413],
  ['a robot, quietly,', { page: '/' }, { 'User-Agent': 'Googlebot/2.1' }, 204],
]) {
  const answer = await post(body, headers);
  say(`${what} is refused`, answer.status === status, answer.status);
}
more = added(before, await totals());
say('and none of them count', Object.keys(more).length === 0, more);

await Promise.all(Array.from({ length: 70 }, (_, i) => post({ page: '/games', from: `tag:made-up-${i}` })));
const tags = [...(await totals()).keys()].filter((key) => key.startsWith(`${today} from`) && key.includes('tag:'));
say('made-up tags run out', new Set(tags.map((t) => t.split(' ').at(-1))).size <= 61 && tags.some((t) => t.endsWith('tag:other')), tags.length);
console.log(failed ? `${failed} failed` : 'All passed');
process.exit(failed ? 1 : 0);

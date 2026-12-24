// Checks the race: its rules, and with an address, the leaderboard behind it.
//
//   npm run test:race
//   npm run cf:build && npx wrangler dev --host localhost    (then, in another terminal)
//   npm run test:race -- http://localhost:8787
//
// The second kind plays real races on the practice leaderboard (localhost or the
// workers.dev address), about a minute's worth, and refuses the real one.

import assert from 'node:assert/strict';
import { BIRDS } from '../lib/guess-birds.ts';
import { choices } from '../lib/guess.ts';
import { check, CLOSES_AT, letters, ordinal, RACE_BIRDS, time, timeLeft } from '../lib/race.ts';

const answerTo = (n) => BIRDS[n - 1].id;
const wrongFor = (n, k = 0) => choices(n).filter((b) => b.id !== answerTo(n))[k].id;
/** Taps for a clean race, one bird every `each` milliseconds. */
const clean = (birds, each = 1000) => birds.map((n, i) => [{ id: answerTo(n), at: (i + 1) * each }]);

// The rules.
const birds = [3, 9, 14, 20, 26, 30, 35, 41, 47, 50];
assert.equal(birds.length, RACE_BIRDS);
assert.deepEqual(check(birds, clean(birds)), { clock: 10_000, wrong: 0 });
const oneWrong = clean(birds);
oneWrong[4].unshift({ id: wrongFor(26), at: 4400 });
assert.deepEqual(check(birds, oneWrong), { clock: 10_000, wrong: 1 });
const spoil = (change) => {
  const taps = structuredClone(clean(birds));
  change(taps);
  return check(birds, taps);
};
for (const [name, change] of [
  ['a bird left out', (t) => t.pop()],
  ['the wrong answer', (t) => (t[2][0].id = wrongFor(14))],
  ['a name that was not offered', (t) => t[2].unshift({ id: 'dodo', at: 2500 })],
  ['the same wrong name twice', (t) => t[2].unshift({ id: wrongFor(14), at: 2400 }, { id: wrongFor(14), at: 2500 })],
  ['a tap after the right one', (t) => t[2].push({ id: wrongFor(14), at: 3100 })],
  ['time running backwards', (t) => (t[5][0].at = 100)],
  ['faster than a hand', (t) => (t[5][0].at = 5010)],
  ['not a time', (t) => (t[9][0].at = NaN)],
  ['not a tap', (t) => (t[0] = [null])],
  ['no taps', (t) => (t[0] = [])],
]) {
  assert.equal(spoil(change), null, name);
}
assert.equal(check(birds, clean(birds, 500)), null, 'ten birds in five seconds');
assert.equal(check(birds, 'taps'), null);

assert.equal(letters('jay'), 'JAY');
for (const no of ['ass', 'kms', 'FKC', 'AB', 'ABCD', 'A1B', '', null, 7, 'É12']) assert.equal(letters(no), null, String(no));
assert.equal(time(24_619), '24.61');
assert.equal(time(64_200), '1:04.20');
assert.deepEqual([1, 2, 3, 4, 11, 12, 13, 21, 22, 101, 111].map(ordinal).join(' '), '1st 2nd 3rd 4th 11th 12th 13th 21st 22nd 101st 111th');
assert.equal(new Date(CLOSES_AT).toLocaleString('en-US', { timeZone: 'America/Los_Angeles' }), '1/1/2027, 12:00:00 AM');
assert.equal(timeLeft(CLOSES_AT), null);
assert.deepEqual(timeLeft(CLOSES_AT - 1000), { days: 0, hours: 0, minutes: 0, seconds: 1 });
console.log('The rules hold.');

const site = process.argv[2];
if (!site) process.exit(0);

// The leaderboard.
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
const post = async (body, headers = {}) => {
  const answer = await fetch(`${origin}/api/race`, {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  return { status: answer.status, ...(await answer.json()) };
};
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
/** Deals, waits out 3, 2, 1 and `play` milliseconds, and hands in `taps(birds)`. */
const race = async (play, taps, player) => {
  const dealt = await post({ do: 'deal', player });
  const go = await post({ do: 'go', pass: dealt.pass });
  await wait(3000 + play);
  const body = { do: 'finish', pass: dealt.pass, taps: taps(dealt.birds), player: dealt.player };
  return { dealt, go, body, finish: await post(body) };
};

const [honest, claimed, slowClaim] = await Promise.all([
  race(8000, (b) => clean(b, 800)),
  race(1000, (b) => clean(b, 800)), // eight seconds claimed after one
  race(12_000, (b) => clean(b, 700)), // seven seconds claimed after twelve
]);
const { player } = honest.dealt;
say('ten different birds are dealt', new Set(honest.dealt.birds).size === RACE_BIRDS, honest.dealt);
say('and a new player gets a number', /^[\w-]{24}$/.test(player), honest.dealt);
say('a race counts', honest.finish.ok && honest.finish.ms === 8000, honest.finish);
say('it stays off the board until it is signed', honest.finish.me?.letters === null, honest.finish.me);
say('a clock that ran longer than the race is refused', claimed.finish.error === 'bad', claimed.finish);
say('a time shorter than the wait is made longer', slowClaim.finish.ms > 10_500, slowClaim.finish);

say('rude letters are refused', (await post({ do: 'sign', player, letters: 'ASS' })).error === 'letters');
const signed = await post({ do: 'sign', player, letters: 'tst' });
say('three letters go up', signed.me?.letters === 'TST' && signed.board.players > 0, signed);
say('a stranger cannot sign', (await post({ do: 'sign', player: 'A'.repeat(24), letters: 'BAD' })).error === 'late');
say('coming back finds the same best', (await post({ do: 'me', player })).me?.ms === 8000);
const read = await (await fetch(`${origin}/api/race`)).json();
say('everyone can read it, without codes', read.top.length > 0 && !/code|player"/.test(JSON.stringify(read)), read);

const again = await post(honest.body);
say('a lost answer can be asked for again', again.ok && again.ms === 8000 && again.best === true, again);
say('but not by someone else', (await post({ ...honest.body, player: 'B'.repeat(24) })).error === 'late');
say('a race starts once', (await post({ do: 'go', pass: honest.dealt.pass })).error === 'late');
const [name, body] = honest.dealt.pass.split(/[:.]/);
say('a made-up pass is refused', (await post({ do: 'go', pass: `${name}:${body}.AAAA` })).error === 'bad');
say('the launch board cannot be reached from here', (await post({ do: 'go', pass: `launch-2027:${body}.AAAA` })).error === 'bad');
const unstarted = await post({ do: 'deal', player });
say('a known player keeps their number', unstarted.player === player, unstarted);
say(
  'a race that never started cannot finish',
  (await post({ do: 'finish', pass: unstarted.pass, taps: clean(unstarted.birds), player })).error === 'late',
);

const [worse, better] = [await race(9000, (b) => clean(b, 900), player), await race(6000, (b) => clean(b, 600), player)];
say('a slower race leaves the best alone', worse.finish.best === false && worse.finish.me.ms === 8000, worse.finish);
say('a faster one replaces it', better.finish.best === true && better.finish.me.ms === 6000 && better.finish.me.letters === 'TST', better.finish);

const [mine, shared, stranger] = [
  await post({ do: 'me', player }),
  await post({ do: 'me', player: null, others: [player] }),
  await post({ do: 'me', player: 'C'.repeat(24), others: [] }),
];
if (mine.me.rank === 1) {
  say('number 1 sees a code', /^[A-Z0-9]{6}$/.test(mine.first?.code) && mine.first.letters === 'TST', mine);
  say('and so does the next person on the same phone', shared.me === null && shared.first?.code === mine.first.code, shared);
} else {
  say('only number 1 sees a code', mine.first === null, mine);
}
say('a stranger does not', stranger.first === null && stranger.me === null, stranger);

for (const [what, body, headers, status] of [
  ['another site', { do: 'deal' }, { Origin: 'https://example.com' }, 403],
  ['a plain form post', { do: 'deal' }, { 'Content-Type': 'text/plain' }, 415],
  ['not JSON', 'do=deal', {}, 400],
  ['nothing asked', {}, {}, 400],
  ['a very long message', { do: 'finish', taps: 'x'.repeat(9000) }, {}, 413],
]) {
  const answer = await post(body, headers);
  say(`${what} is refused`, answer.status === status, answer);
}
console.log(failed ? `${failed} failed` : 'All passed');
process.exit(failed ? 1 : 0);

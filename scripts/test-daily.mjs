// Proves the daily puzzle's rules (lib/daily.ts) and its list of birds. Runs
// under plain Node 22.18+:
//
//   npm run test:daily

import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BIRDS } from '../lib/daily-birds.ts';
import { choices, found, lookBox, painting, POINTS, puzzle, puzzleNumber, result, shareText, streak } from '../lib/daily.ts';

// The list: every bird is there once, with both of its pictures.
assert.equal(new Set(BIRDS.map((b) => b.id)).size, BIRDS.length);
assert.equal(new Set(BIRDS.map((b) => b.name)).size, BIRDS.length);
BIRDS.forEach((_, i) => {
  for (const small of [false, true]) {
    assert.ok(existsSync(new URL(`../public${painting(i + 1, small)}`, import.meta.url)), painting(i + 1, small));
  }
});

// The names: nine different ones, always with the answer, the same every time, and never both hummingbirds.
const hummers = (list) => list.filter((b) => b.like.includes('hummingbird')).length;
for (let n = 1; n <= BIRDS.length * 2; n += 1) {
  const names = choices(n);
  assert.equal(new Set(names).size, 9);
  assert.ok(names.includes(puzzle(n)));
  assert.deepEqual(choices(n), names);
  if (hummers([puzzle(n)])) assert.equal(hummers(names), 1);
}

// The kind of bird leads: a woodpecker is always up against another, and a crow against a jay or magpie.
for (const kind of ['owl', 'woodpecker', 'corvid', 'duck', 'wader', 'puffin']) {
  BIRDS.forEach((b, i) => {
    if (b.like.includes(kind)) assert.ok(choices(i + 1).filter((c) => c.like.includes(kind)).length > 1, b.id);
  });
}

// The color can't settle it: at least four of the nine names fit what the close-up shows.
BIRDS.forEach((b, i) => {
  const shows = b.shows.split(' ');
  const fit = choices(i + 1).filter((c) => c === b || c.like.split(' ').some((t) => shows.includes(t)));
  assert.ok(fit.length >= 4, `${b.id}: ${fit.map((c) => c.id)}`);
});

// The date: the player's own calendar, day 1 on Dec 23 2026 and never less, and no skip when the clocks change.
assert.equal(puzzleNumber(new Date(2026, 11, 20)), 1);
assert.equal(puzzleNumber(new Date(2026, 11, 23, 0, 0)), 1);
assert.equal(puzzleNumber(new Date(2026, 11, 23, 23, 59)), 1);
assert.equal(puzzleNumber(new Date(2026, 11, 24, 0, 0)), 2);
for (let d = 1; d <= 365; d += 1) assert.equal(puzzleNumber(new Date(2026, 11, 22 + d, 12)), d);
assert.equal(puzzle(BIRDS.length + 1), puzzle(1));

// The looks: each stays on the painting and contains the one before, and the last is all of it.
const E = 1e-9;
for (const { id, closeUp } of BIRDS) {
  let inside = closeUp;
  POINTS.forEach((_, i) => {
    const b = lookBox(closeUp, i);
    assert.ok(b.x >= -E && b.y >= -E && b.x + b.w <= 1 + E && b.y + b.w <= 1 + E, id);
    assert.ok(b.x <= inside.x + E && b.y <= inside.y + E, id);
    assert.ok(b.x + b.w >= inside.x + inside.w - E && b.y + b.w >= inside.y + inside.w - E, id);
    inside = b;
  });
  assert.ok(Math.abs(inside.w - 1) < E, id);
}

// The words: nothing a player reads before the answer names the bird.
for (const b of BIRDS) {
  const own = b.name.toLowerCase().split(/[ ’-]/).filter((w) => w.length > 4 && !['black', 'white'].includes(w));
  for (const w of own) assert.ok(!b.seen.toLowerCase().includes(w), `${b.id}: "${b.seen}"`);
}

// The score.
assert.deepEqual(result([], 'crow'), { won: false, done: false, points: 0 });
assert.deepEqual(result(['crow'], 'crow'), { won: true, done: true, points: 9 });
assert.deepEqual(result(['a', 'jay', 'crow'], 'crow'), { won: true, done: true, points: 4 });
assert.deepEqual(result(['a', 'b', 'c', 'd', 'crow'], 'crow'), { won: true, done: true, points: 2 });
assert.deepEqual(result(['a', 'b', 'c', 'd', 'jay'], 'crow'), { won: false, done: true, points: 0 });

// Days in a row: a miss still counts as playing, and a skipped or half-played day ends it.
const right = (n) => [puzzle(n).id];
const missed = ['a', 'b', 'c', 'd', 'e'];
assert.equal(streak({ 1: right(1), 2: missed, 3: right(3) }, 3), 3);
assert.equal(streak({ 1: right(1), 3: right(3) }, 3), 1);
assert.equal(streak({ 1: right(1), 2: ['a'], 3: right(3) }, 3), 1);
assert.equal(streak({}, 3), 0);

// The collection: one of each bird named, and nothing for a miss or an unfinished day.
assert.deepEqual(found({ 3: right(3), 1: right(1), 2: missed, 4: ['a'], [BIRDS.length + 1]: right(1) }), [1, 3]);

assert.equal(shareText(4, ['a', 'jay'], 6), 'Bird League daily bird 4: 6 of 9 points, on look 2.\nhttps://birdleague.app/daily');
assert.equal(shareText(4, missed, 0), 'Bird League daily bird 4: I missed it. 0 points.\nhttps://birdleague.app/daily');

console.log(`Daily puzzle: ${BIRDS.length} birds, one a day, all checks pass`);

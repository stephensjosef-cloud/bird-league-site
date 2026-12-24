// Proves the guessing game's rules (lib/guess.ts) and its list of birds. Runs
// under plain Node 22.18+:
//
//   npm run test:guess

import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BIRDS, OTHERS } from '../lib/guess-birds.ts';
import { choices, lookBox, painting, POINTS, progress, result, shareText } from '../lib/guess.ts';

// The list: every bird is there once, with both of its pictures.
const ALL = [...BIRDS, ...OTHERS];
assert.equal(new Set(ALL.map((b) => b.id)).size, ALL.length);
assert.equal(new Set(ALL.map((b) => b.name)).size, ALL.length);
BIRDS.forEach((_, i) => {
  for (const small of [false, true]) {
    assert.ok(existsSync(new URL(`../public${painting(i + 1, small)}`, import.meta.url)), painting(i + 1, small));
  }
});

// The names: nine different ones, always with the answer, the same every time, and never both hummingbirds.
const hummers = (list) => list.filter((b) => b.like.includes('hummingbird')).length;
BIRDS.forEach((b, i) => {
  const names = choices(i + 1);
  assert.equal(new Set(names).size, 9);
  assert.ok(names.includes(b));
  assert.deepEqual(choices(i + 1), names);
  if (hummers([b])) assert.equal(hummers(names), 1);
});

// The kind of bird leads: a woodpecker is always up against another, and a crow against a jay or magpie.
for (const kind of ['owl', 'woodpecker', 'corvid', 'duck', 'wader', 'puffin']) {
  BIRDS.forEach((b, i) => {
    if (b.like.includes(kind)) assert.ok(choices(i + 1).filter((c) => c.like.includes(kind)).length > 1, b.id);
  });
}

// Nobody can get there by crossing off birds already played: seven of the nine names are still possible.
BIRDS.forEach((b, i) => {
  const played = BIRDS.slice(0, i);
  assert.ok(choices(i + 1).filter((c) => !played.includes(c)).length >= 7, b.id);
});

// The color can't settle it: at least five of the nine names fit what the close-up shows.
BIRDS.forEach((b, i) => {
  const shows = b.shows.split(' ');
  const fit = choices(i + 1).filter((c) => c === b || c.like.split(' ').some((t) => shows.includes(t)));
  assert.ok(fit.length >= 5, `${b.id}: ${fit.map((c) => c.id)}`);
});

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

// Where a player is up to: the first bird not finished, so a miss counts as played and a half-played one waits.
const right = (n) => [BIRDS[n - 1].id];
const missed = ['a', 'b', 'c', 'd', 'e'];
assert.deepEqual(progress({}), { finished: 0, named: [], points: 0, upTo: 1 });
assert.deepEqual(progress({ 1: right(1), 2: missed, 3: ['a'] }), { finished: 2, named: [1], points: 9, upTo: 3 });
assert.deepEqual(progress({ 1: right(1), 3: ['a', ...right(3)] }), { finished: 2, named: [1, 3], points: 15, upTo: 2 });
const every = Object.fromEntries(BIRDS.map((_, i) => [i + 1, right(i + 1)]));
assert.deepEqual(progress(every), {
  finished: BIRDS.length,
  named: BIRDS.map((_, i) => i + 1),
  points: BIRDS.length * POINTS[0],
  upTo: BIRDS.length,
});

// The text a player sends: finished birds only.
const link = 'https://birdleague.app/guess';
assert.equal(shareText({ 1: missed }), `Which bird is this? I got 0 of 9 points on 1 bird.\n${link}`);
assert.equal(shareText({ 1: right(1), 2: ['a', ...right(2)], 3: ['a'] }), `Which bird is this? I got 15 of 18 points on 2 birds.\n${link}`);

console.log(`Guess the bird: ${BIRDS.length} birds, all checks pass`);

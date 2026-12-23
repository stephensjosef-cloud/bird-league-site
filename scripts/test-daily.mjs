// Proves the daily puzzle's rules (lib/daily.ts) and its list of birds. Runs
// under plain Node 22.18+:
//
//   npm run test:daily

import assert from 'node:assert/strict';
import { ART_BOX, BIRDS, SCHEDULE } from '../lib/daily-birds.ts';
import { lookBox, POINTS, puzzle, puzzleNumber, result, shareText, SKIP, streak } from '../lib/daily.ts';

// The list: every close-up is used once, and a bird never comes back within five days.
const all = BIRDS.flatMap((b) => b.closeUps.map((_, i) => `${b.id} ${i}`)).sort();
assert.deepEqual(SCHEDULE.map((s) => s.join(' ')).sort(), all);
SCHEDULE.forEach(([id], i) => {
  for (let back = 1; back <= 5; back += 1) {
    assert.notEqual(id, SCHEDULE[(i - back + SCHEDULE.length) % SCHEDULE.length][0], `day ${i + 1} repeats too soon`);
  }
});

// The date: the player's own calendar, day 1 on Jan 1 2027 and never less, and no skip when the clocks change.
assert.equal(puzzleNumber(new Date(2026, 11, 25)), 1);
assert.equal(puzzleNumber(new Date(2027, 0, 1, 0, 0)), 1);
assert.equal(puzzleNumber(new Date(2027, 0, 1, 23, 59)), 1);
assert.equal(puzzleNumber(new Date(2027, 0, 2, 0, 0)), 2);
for (let d = 1; d <= 365; d += 1) assert.equal(puzzleNumber(new Date(2027, 0, d, 12)), d);
assert.equal(puzzle(SCHEDULE.length + 1).bird, puzzle(1).bird);

// The looks: each stays on the drawing and contains the one before, and the last is the whole bird.
const E = 1e-9;
for (const { closeUps } of BIRDS) {
  for (const c of closeUps) {
    const boxes = POINTS.map((_, i) => lookBox(c, i));
    let inside = boxes[0];
    for (const b of [...boxes, ART_BOX]) {
      assert.ok(b.x <= inside.x + E && b.y <= inside.y + E);
      assert.ok(b.x + b.w >= inside.x + inside.w - E && b.y + b.h >= inside.y + inside.h - E);
      inside = b;
    }
    for (const k of ['x', 'y', 'w', 'h']) assert.ok(Math.abs(boxes.at(-1)[k] - ART_BOX[k]) < E);
  }
}

// The words: nothing a player reads before the answer names the bird.
for (const b of BIRDS) {
  const own = b.name.toLowerCase().split(/[ ’-]/).filter((w) => w.length > 4 && !['black', 'white'].includes(w));
  for (const c of b.closeUps) for (const w of own) assert.ok(!c.seen.toLowerCase().includes(w), `${b.id}: "${c.seen}"`);
}

// The score.
assert.deepEqual(result([], 'crow'), { won: false, done: false, points: 0 });
assert.deepEqual(result(['crow'], 'crow'), { won: true, done: true, points: 9 });
assert.deepEqual(result([SKIP, 'jay', 'crow'], 'crow'), { won: true, done: true, points: 4 });
assert.deepEqual(result([SKIP, SKIP, SKIP, SKIP, 'crow'], 'crow'), { won: true, done: true, points: 2 });
assert.deepEqual(result([SKIP, SKIP, SKIP, SKIP, 'jay'], 'crow'), { won: false, done: true, points: 0 });

// Days in a row: a miss still counts as playing, and a skipped or half-played day ends it.
const right = (n) => [puzzle(n).bird.id];
const missed = [SKIP, SKIP, SKIP, SKIP, 'nobody'];
assert.equal(streak({ 1: right(1), 2: missed, 3: right(3) }, 3), 3);
assert.equal(streak({ 1: right(1), 3: right(3) }, 3), 1);
assert.equal(streak({ 1: right(1), 2: [SKIP], 3: right(3) }, 3), 1);
assert.equal(streak({}, 3), 0);

assert.equal(shareText(4, [SKIP, 'jay'], 6), 'Bird League daily bird 4: 6 of 9 points, on look 2.\nhttps://birdleague.app/daily');
assert.equal(shareText(4, missed, 0), 'Bird League daily bird 4: I missed it. 0 points.\nhttps://birdleague.app/daily');

console.log(`Daily puzzle: ${SCHEDULE.length} days from ${BIRDS.length} birds, all checks pass`);

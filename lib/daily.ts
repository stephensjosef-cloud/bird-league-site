// The rules of the daily puzzle: which bird is up, what a guess is worth, and
// the text a player sends. No browser code, so scripts/test-daily.mjs can run it.

import { BIRDS, type Box, type DailyBird } from './daily-birds.ts';

/** Puzzle 1 is this day. Months count from 0, so 11 is December. */
const FIRST_DAY = Date.UTC(2026, 11, 23);
const DAY_MS = 86_400_000;

/** How far out each look is, from the close-up (0) to the whole painting (1). */
const ZOOM = [0, 0.4, 0.64, 0.84, 1];

/** What naming the bird is worth on each look: the app's own points, Elite down to Common. */
export const POINTS = [9, 6, 4, 3, 2];

/** How many names a player picks from. */
const NAMES = 9;

/** One entry per look used: the bird guessed. */
export type Looks = string[];

/** Every day played on this device, by puzzle number. */
export type History = Record<string, Looks>;

/** Today's puzzle number by the player's own calendar, so it changes at their midnight. */
export function puzzleNumber(now: Date): number {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(1, Math.round((today - FIRST_DAY) / DAY_MS) + 1);
}

export function puzzle(n: number): DailyBird {
  return BIRDS[(n - 1) % BIRDS.length];
}

/** The painting for puzzle n, or its small copy. */
export function painting(n: number, small = false): string {
  const file = String(((n - 1) % BIRDS.length) + 1).padStart(2, '0');
  return `/daily/${file}${small ? '-s' : ''}.webp`;
}

/** Mixes puzzle n with a word into a number, the same one on every device. */
function mix(n: number, word: string): number {
  let h = Math.imul(n, 0x9e3779b1) ^ 0x811c9dc5;
  for (const c of word) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  return (h ^ (h >>> 13)) >>> 0;
}

const KINDS = ['owl', 'raptor', 'woodpecker', 'corvid', 'duck', 'wader', 'puffin', 'ground'];

/** The names to pick from: the answer, seven birds it could pass for and one other, in A to Z order. */
export function choices(n: number): DailyBird[] {
  const answer = puzzle(n);
  const traits = answer.like.split(' ');
  const shows = answer.shows.split(' ');
  // Being the same kind of bird, or matching what the close-up shows, counts for more than anything else in common.
  const shared = (b: DailyBird) =>
    b.like
      .split(' ')
      .reduce((sum, t) => sum + (shows.includes(t) ? 3 : 0) + (traits.includes(t) ? (KINDS.includes(t) ? 5 : 1) : 0), 0);
  const others = BIRDS.filter((b) => b !== answer && !tooAlike(b, answer)).sort((a, b) => mix(n, a.id) - mix(n, b.id));
  const like = [...others].sort((a, b) => shared(b) - shared(a)).slice(0, 7);
  const rest = others.filter((b) => !like.includes(b)).slice(0, NAMES - 1 - like.length);
  return [answer, ...like, ...rest].sort((a, b) => a.name.localeCompare(b.name, 'en'));
}

/** The painted Ruby-throated Hummingbirds hide their throats, so nobody could rule out an Anna's. */
function tooAlike(a: DailyBird, b: DailyBird): boolean {
  return a.like.includes('hummingbird') && b.like.includes('hummingbird');
}

/** The part of the painting a look shows. Look 0 is the close-up and the last is all of it. */
export function lookBox(closeUp: Box, look: number): Box {
  const w = closeUp.w ** (1 - ZOOM[look]);
  // Every look contains the one before it.
  const t = (w - closeUp.w) / (1 - closeUp.w);
  return { x: closeUp.x * (1 - t), y: closeUp.y * (1 - t), w };
}

/** The puzzles this device has named, one for each bird, oldest first. */
export function found(history: History): number[] {
  const days = Object.keys(history).map(Number).filter((n) => n >= 1 && result(history[n], puzzle(n).id).won);
  return days.sort((a, b) => a - b).filter((n, i, all) => all.findIndex((m) => puzzle(m) === puzzle(n)) === i);
}

export function result(looks: Looks, answer: string): { won: boolean; done: boolean; points: number } {
  const won = looks.length > 0 && looks[looks.length - 1] === answer;
  return { won, done: won || looks.length >= POINTS.length, points: won ? POINTS[looks.length - 1] : 0 };
}

/** Days finished in a row, ending with puzzle n. */
export function streak(history: History, n: number): number {
  let days = 0;
  while (n - days >= 1 && result(history[n - days] ?? [], puzzle(n - days).id).done) days += 1;
  return days;
}

export const DAILY_URL = 'https://birdleague.app/daily';

export function shareText(n: number, looks: Looks, points: number): string {
  const score = points ? `${points} of ${POINTS[0]} points, on look ${looks.length}.` : 'I missed it. 0 points.';
  return `Bird League daily bird ${n}: ${score}\n${DAILY_URL}`;
}

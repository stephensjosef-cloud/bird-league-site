// The rules of the guessing game: which bird is up, what a guess is worth, and
// the text a player sends. No browser code, so scripts/test-guess.mjs can run it.

import { BIRDS, OTHERS, type Box, type Name } from './guess-birds.ts';

/** How far out each look is, from the close-up (0) to the whole painting (1). */
const ZOOM = [0, 0.4, 0.64, 0.84, 1];

/** What naming the bird is worth on each look: the app's own points, Elite down to Common. */
export const POINTS = [9, 6, 4, 3, 2];

/** How many names a player picks from. */
const NAMES = 9;

/** One entry per look used: the bird guessed. */
export type Looks = string[];

/** Every bird played on this device, by its number in the list, counting from 1. */
export type History = Record<string, Looks>;

/** The painting of bird n, or its small copy. */
export function painting(n: number, small = false): string {
  return `/guess/${String(n).padStart(2, '0')}${small ? '-s' : ''}.webp`;
}

/** Mixes bird n's number with a word into a number, the same one on every device. */
function mix(n: number, word: string): number {
  let h = Math.imul(n, 0x9e3779b1) ^ 0x811c9dc5;
  for (const c of word) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  return (h ^ (h >>> 13)) >>> 0;
}

const KINDS = ['owl', 'raptor', 'woodpecker', 'corvid', 'duck', 'wader', 'puffin', 'ground'];
const kind = (b: Name) => KINDS.find((k) => b.like.split(' ').includes(k));

/**
 * The names to pick from: the answer, seven birds it could pass for and one other, in A to Z order.
 * At most two have been an answer already, so nobody can work it out by crossing those off.
 */
export function choices(n: number): Name[] {
  const answer = BIRDS[n - 1];
  const played: Name[] = BIRDS.slice(0, n - 1);
  const traits = answer.like.split(' ');
  const shows = answer.shows.split(' ');
  // Being the same kind of bird, or matching what the close-up shows, counts for more than anything else in common.
  const shared = (b: Name) =>
    b.like
      .split(' ')
      .reduce((sum, t) => sum + (shows.includes(t) ? 3 : 0) + (traits.includes(t) ? (KINDS.includes(t) ? 5 : 1) : 0), 0);
  const others = [...BIRDS, ...OTHERS]
    .filter((b) => b !== answer && !tooAlike(b, answer))
    .sort((a, b) => mix(n, a.id) - mix(n, b.id));

  const like: Name[] = [];
  for (const b of [...others].sort((a, b) => shared(b) - shared(a))) {
    if (like.length === NAMES - 2) break;
    if (played.includes(b) && like.filter((l) => played.includes(l)).length === 2) continue;
    // A page of nothing but owls would be a quiz for experts.
    if (kind(b) && kind(b) === kind(answer) && like.filter((l) => kind(l) === kind(b)).length === 3) continue;
    like.push(b);
  }
  const other = others.filter((b) => !like.includes(b) && !played.includes(b)).slice(0, 1);
  return [answer, ...like, ...other].sort((a, b) => a.name.localeCompare(b.name, 'en'));
}

/** The painted Ruby-throated Hummingbirds hide their throats, so nobody could rule out an Anna's. */
function tooAlike(a: Name, b: Name): boolean {
  return a.like.includes('hummingbird') && b.like.includes('hummingbird');
}

/** The part of the painting a look shows. Look 0 is the close-up and the last is all of it. */
export function lookBox(closeUp: Box, look: number): Box {
  const w = closeUp.w ** (1 - ZOOM[look]);
  // Every look contains the one before it.
  const t = (w - closeUp.w) / (1 - closeUp.w);
  return { x: closeUp.x * (1 - t), y: closeUp.y * (1 - t), w };
}

export function result(looks: Looks, answer: string): { won: boolean; done: boolean; points: number } {
  const won = looks.length > 0 && looks[looks.length - 1] === answer;
  return { won, done: won || looks.length >= POINTS.length, points: won ? POINTS[looks.length - 1] : 0 };
}

/** What this device has done so far: the birds finished, the ones it named (by number), its points, and the bird it is up to. */
export function progress(history: History): { finished: number; named: number[]; points: number; upTo: number } {
  const results = BIRDS.map((b, i) => result(history[i + 1] ?? [], b.id));
  const next = results.findIndex((r) => !r.done);
  return {
    finished: results.filter((r) => r.done).length,
    named: results.flatMap((r, i) => (r.won ? [i + 1] : [])),
    points: results.reduce((sum, r) => sum + r.points, 0),
    upTo: next < 0 ? BIRDS.length : next + 1, // the last one, once they are all finished
  };
}

export const GUESS_URL = 'https://birdleague.app/guess';

/** "27 of 45 points on 5 birds". The birds come in the same order for everyone, so two scores compare. */
export function score(history: History): string {
  const { finished, points } = progress(history);
  return `${points} of ${finished * POINTS[0]} points on ${finished} ${finished === 1 ? 'bird' : 'birds'}`;
}

export function shareText(history: History): string {
  return `Which bird is this? I got ${score(history)}.\n${GUESS_URL}`;
}

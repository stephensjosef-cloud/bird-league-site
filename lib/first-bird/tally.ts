import birds from './birds.json';
import places from './places.json';
import { ELSEWHERE, UNNAMED, type Board, type Counted, type PlaceBoard } from './rules';

// The count itself, with no storage and no network, so it can be tested on its
// own. cloudflare/first-bird.ts keeps it on disk.

const BIRD_NAMES = new Set<string>([UNNAMED, ...birds.map(([name]) => name as string)]);
const PLACE_IDS = new Set<string>([ELSEWHERE]);
for (const [region, { list }] of Object.entries(places)) {
  PLACE_IDS.add(region);
  for (const [id] of list) PLACE_IDS.add(`${region}-${id}`);
}

export const isBird = (name: unknown): name is string => typeof name === 'string' && BIRD_NAMES.has(name);
export const isPlace = (id: unknown): id is string => typeof id === 'string' && PLACE_IDS.has(id);

const TOP = 10;

const topOf = (counts: Map<string, number>): Counted[] =>
  [...counts]
    .filter(([name]) => name !== UNNAMED)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, TOP);

function bump(counts: Map<string, number>, key: string, n: number): void {
  const sum = (counts.get(key) ?? 0) + n;
  if (sum > 0) counts.set(key, sum);
  else counts.delete(key);
}

export type SavedTally = Record<string, Record<string, number>>;

export class Tally {
  private total = 0;
  private birds = new Map<string, number>();
  private places = new Map<string, Map<string, number>>();

  static from(saved: SavedTally): Tally {
    const tally = new Tally();
    for (const [place, counts] of Object.entries(saved)) {
      for (const [bird, n] of Object.entries(counts)) tally.add(bird, place, n);
    }
    return tally;
  }

  add(bird: string, place: string, n = 1): void {
    this.total += n;
    bump(this.birds, bird, n);
    let here = this.places.get(place);
    if (!here) this.places.set(place, (here = new Map()));
    bump(here, bird, n);
    if (here.size === 0) this.places.delete(place);
  }

  save(): SavedTally {
    return Object.fromEntries([...this.places].map(([place, counts]) => [place, Object.fromEntries(counts)]));
  }

  board(): Board {
    const lights: Counted[] = [];
    for (const [place, counts] of this.places) {
      let n = 0;
      for (const c of counts.values()) n += c;
      lights.push([place, n]);
    }
    return { total: this.total, kinds: this.birds.size - (this.birds.has(UNNAMED) ? 1 : 0), birds: topOf(this.birds), lights };
  }

  /** A county or city on its own, or a whole state or province ('CA'). */
  placeBoard(place: string): PlaceBoard {
    const sum = new Map<string, number>();
    let total = 0;
    for (const [id, counts] of this.places) {
      if (id !== place && !id.startsWith(`${place}-`)) continue;
      for (const [bird, n] of counts) {
        bump(sum, bird, n);
        total += n;
      }
    }
    return { place, total, birds: topOf(sum) };
  }
}

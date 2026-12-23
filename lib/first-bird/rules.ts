// What /firstbird keeps, and when it is open (FIRST-BIRD-WEB-1).
//
// The page asks for two things: a bird, picked from the app's own list, and a
// county (or the nearest larger city in Canada). There is no free text, so there
// is nothing rude to type, and nothing about the person is asked for or kept.

/** The year the page is about. */
export const YEAR = 2027;

/** Stored for "I don't know its name". It lights the map and stays out of the bird list. */
export const UNNAMED = 'Not named';

/** The place for anyone outside the US and Canada. It counts, and lights nothing. */
export const ELSEWHERE = 'elsewhere';

// January 1 starts in Newfoundland and January 7 ends in Hawaii. The server
// takes birds between the two; the page itself goes by the visitor's own date.
export const OPENS_AT = Date.UTC(YEAR, 0, 1, 3, 30);
export const CLOSES_AT = Date.UTC(YEAR, 0, 8, 10, 0);

export type Phase = 'before' | 'open' | 'after';

/** Where the visitor's own calendar stands: January 1 to 7 is open. */
export function phaseAt(now: Date): Phase {
  if (now < new Date(YEAR, 0, 1)) return 'before';
  return now < new Date(YEAR, 0, 8) ? 'open' : 'after';
}

export type Counted = [name: string, count: number];

/** Everything the map draws. */
export type Board = {
  total: number;
  /** How many different birds have been named. */
  kinds: number;
  birds: Counted[];
  /** Every place with a bird: 'CA-097' is a county, 'CA' a state on its own. */
  lights: Counted[];
};

/** One county, city, state or province. */
export type PlaceBoard = { place: string; total: number; birds: Counted[] };

export type AddError = 'bad' | 'not_open' | 'closed' | 'paused' | 'too_many' | 'full' | 'too_late' | 'busy';
/** `undo` takes this one bird back out, for a few minutes. */
export type AddAnswer = { ok: true; board: Board; here: PlaceBoard; undo: string } | { ok: false; error: AddError };
export type UndoAnswer = { ok: true; board: Board } | { ok: false; error: AddError };
export type BoardAnswer = Board & { paused?: boolean };

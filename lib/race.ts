// The rules of the race on birdleague.app/race: ten birds, fastest time wins.
//
// Shared by the page (components/Race.tsx) and by the leaderboard that checks
// every time (cloudflare/race.ts). No browser or server code, so
// scripts/test-race.mjs can run it.

import { BIRDS } from './guess-birds.ts';
import { choices } from './guess.ts';

/** Birds in a race. */
export const RACE_BIRDS = 10;
/** What a wrong name costs. */
export const WRONG_MS = 5_000;
/** 3, 2, 1. The clock starts this long after the server hears that the paintings are in. */
export const COUNT_IN_MS = 3_000;

/** Midnight in California as January 1, 2027 begins: the day the app opens. Races started before it count. */
export const CLOSES_AT = Date.UTC(2027, 0, 1, 8);
/** The last races can still be finished and signed for this long. Then the winner goes up. */
export const SETTLES_AT = CLOSES_AT + 20 * 60_000;
/** The winner writes in by the end of January 8, Pacific time. */
export const CLAIM_BY = 'January 8';
export const CLAIM_ENDS_AT = Date.UTC(2027, 0, 9, 8);
export const CONTACT = 'birdleaguehq@gmail.com';
export const RACE_URL = 'https://birdleague.app/race';

/** How many times the page lists. */
export const TOP = 10;

/** A name tapped, and when: milliseconds after the clock started. */
export type Tap = { id: string; at: number };
/** The taps for one bird, in order. The last one is right. */
export type Taps = Tap[];

/** Nobody sees a close-up, finds its name and taps it faster than this. */
const FASTEST_BIRD_MS = 250;
const FASTEST_RACE_MS = 6_000;

/**
 * Checks a finished race against the birds it was dealt. Gives back the clock
 * when the last bird was named and how many names were wrong, or null if it
 * can't have been played that way.
 */
export function check(birds: number[], taps: unknown): { clock: number; wrong: number } | null {
  if (!Array.isArray(taps) || taps.length !== birds.length) return null;
  let clock = 0;
  let wrong = 0;
  for (const [i, n] of birds.entries()) {
    const tapped: unknown = taps[i];
    const names = choices(n).map((b) => b.id);
    if (!Array.isArray(tapped) || tapped.length < 1 || tapped.length > names.length) return null;
    const from = clock;
    const seen = new Set<string>();
    for (const tap of tapped as Partial<Tap>[]) {
      if (!tap || typeof tap.id !== 'string' || typeof tap.at !== 'number' || !Number.isFinite(tap.at)) return null;
      if (!names.includes(tap.id) || seen.has(tap.id) || tap.at < clock) return null;
      seen.add(tap.id);
      clock = tap.at;
    }
    if (clock - from < FASTEST_BIRD_MS) return null;
    const answer = BIRDS[n - 1].id;
    if (tapped.at(-1).id !== answer || [...seen].indexOf(answer) !== tapped.length - 1) return null;
    wrong += tapped.length - 1;
  }
  return clock < FASTEST_RACE_MS ? null : { clock, wrong };
}

/** 24.61, or 1:04.20 past a minute. */
export function time(ms: number): string {
  const hundredths = Math.floor(ms / 10);
  const seconds = Math.floor(hundredths / 100);
  const rest = String(hundredths % 100).padStart(2, '0');
  return seconds < 60 ? `${seconds}.${rest}` : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}.${rest}`;
}

/** "24.61 seconds" or "1:04.20", for a sentence. */
export function timeInWords(ms: number): string {
  return ms < 60_000 ? `${time(ms)} seconds` : time(ms);
}

export function shareText(ms: number): string {
  return `I named ${RACE_BIRDS} birds in ${timeInWords(ms)}. Can you beat that?\n${RACE_URL}`;
}

export function ordinal(n: number): string {
  const end = n % 100 > 10 && n % 100 < 14 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
  return `${n}${end}`;
}

/** Whole days, hours, minutes and seconds left, or null once it is over. */
export function timeLeft(now: number): { days: number; hours: number; minutes: number; seconds: number } | null {
  const s = Math.ceil((CLOSES_AT - now) / 1000);
  if (s <= 0) return null;
  return { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
}

// Players sign with three letters, as on an arcade machine. Nobody has to give a
// name, and three letters leave little room for a rude one. These are refused.
const RUDE = new Set(
  `ANL ARS ASS AZZ BCH BJS BTC BUM CLT CNT COC COK COQ CRP CUK CUM CUN DCK DIC DIE DIK DIQ DIX DTF DYC DYK FAG FAK FAP FAT FCK FCU FEK FFS FGT FIK
   FKC FKK FKN FKR FKU FML FOK FQU FUC FUG FUK FUQ FUU FUV FUX FUY GAY GOK GUK GUN HEI HIV HJS HOE HOR JAP JEW JIZ JZZ KIK KIL KKK KMS KNT KUK KUM KYS
   LEZ LSD MFR MIL MLF NAZ NEG NGA NGG NGR NIG NIP NUT ORL PAK PDO PEE PIS PMS PNS PNZ POO PRN PSY PUS RAP RTD SCK SEX SHI SHT SLT SMD SOB SPC STD STI
   SUC SUK SUX TIT TTS TWT VAG VJJ WAP WHR WNK WOP WTF XTC XXX`.split(/\s+/),
);

/** Three capital letters that can go on the page, or null. */
export function letters(typed: unknown): string | null {
  if (typeof typed !== 'string') return null;
  const up = typed.toUpperCase();
  return /^[A-Z]{3}$/.test(up) && !RUDE.has(up) ? up : null;
}

/** One line of the leaderboard. */
export type Row = { rank: number; letters: string; ms: number };
export type Board = { top: Row[]; players: number };
/** The visitor's own best. */
export type Mine = { rank: number; letters: string | null; ms: number };
/** Number 1, when it is someone who raced on this phone or computer. The code proves it. */
export type First = { letters: string; code: string };

/** `player` is who the race is for: a random number the browser keeps, new if it had none. */
export type Dealt = { ok: true; birds: number[]; pass: string; player: string };
export type Started = { ok: true };
export type Finished = { ok: true; ms: number; wrong: number; best: boolean; me: Mine; board: Board };
export type Seen = { ok: true; me: Mine | null; first: First | null; board: Board };
export type RaceError = 'bad' | 'letters' | 'late' | 'too_many' | 'full' | 'busy';
export type Refused = { ok: false; error: RaceError };
/** What everyone can read. Once the launch race is over `winner` is who won it, or 'soon' while the last races come in. */
export type BoardAnswer = Board & { winner?: Row | 'soon' | null };

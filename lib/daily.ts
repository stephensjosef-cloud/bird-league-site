// The rules of the daily puzzle: which bird is up, what a guess is worth, and
// the text a player sends. No browser code, so scripts/test-daily.mjs can run it.

import { ART_BOX, BIRDS, SCHEDULE, type CloseUp, type DailyBird } from './daily-birds.ts';

/** Puzzle 1 is this day. Months count from 0, so 0 is January. */
const FIRST_DAY = Date.UTC(2027, 0, 1);
const DAY_MS = 86_400_000;

/** How far out each look is, from the close-up (0) to the whole bird (1). */
const ZOOM = [0, 0.4, 0.64, 0.84, 1];

/** What naming the bird is worth on each look: the app's own points, Elite down to Common. */
export const POINTS = [9, 6, 4, 3, 2];

/** One entry per look used: the bird guessed, or SKIP for zooming out without a guess. */
export type Looks = string[];
export const SKIP = '';

/** Every day played on this device, by puzzle number. */
export type History = Record<string, Looks>;

/** Today's puzzle number by the player's own calendar, so it changes at their midnight. */
export function puzzleNumber(now: Date): number {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(1, Math.round((today - FIRST_DAY) / DAY_MS) + 1);
}

export function puzzle(n: number): { bird: DailyBird; closeUp: CloseUp } {
  const [id, view] = SCHEDULE[(n - 1) % SCHEDULE.length];
  const bird = BIRDS.find((b) => b.id === id);
  if (!bird) throw new Error(`No bird called ${id}`);
  return { bird, closeUp: bird.closeUps[view] };
}

export type Box = { x: number; y: number; w: number; h: number };

/** The part of the drawing a look shows. Look 0 is the close-up and the last is the whole bird. */
export function lookBox(closeUp: CloseUp, look: number): Box {
  const ratio = ART_BOX.h / ART_BOX.w;
  const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
  const x0 = clamp(closeUp.x - closeUp.w / 2, ART_BOX.x, ART_BOX.x + ART_BOX.w - closeUp.w);
  const y0 = clamp(closeUp.y - (closeUp.w * ratio) / 2, ART_BOX.y, ART_BOX.y + ART_BOX.h - closeUp.w * ratio);
  const w = closeUp.w * (ART_BOX.w / closeUp.w) ** ZOOM[look];
  // Every look contains the one before it.
  const t = (w - closeUp.w) / (ART_BOX.w - closeUp.w);
  return { x: x0 + t * (ART_BOX.x - x0), y: y0 + t * (ART_BOX.y - y0), w, h: w * ratio };
}

export function result(looks: Looks, answer: string): { won: boolean; done: boolean; points: number } {
  const won = looks.length > 0 && looks[looks.length - 1] === answer;
  return { won, done: won || looks.length >= POINTS.length, points: won ? POINTS[looks.length - 1] : 0 };
}

/** Days finished in a row, ending with puzzle n. */
export function streak(history: History, n: number): number {
  let days = 0;
  while (n - days >= 1 && result(history[n - days] ?? [], puzzle(n - days).bird.id).done) days += 1;
  return days;
}

export const DAILY_URL = 'https://birdleague.app/daily';

export function shareText(n: number, looks: Looks, points: number): string {
  const score = points ? `${points} of ${POINTS[0]} points, on look ${looks.length}.` : 'I missed it. 0 points.';
  return `Bird League daily bird ${n}: ${score}\n${DAILY_URL}`;
}

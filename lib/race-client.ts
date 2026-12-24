// How the pages talk to the race leaderboard (cloudflare/race.ts).

import type { BoardAnswer, Refused, Seen } from './race';

const API = '/api/race';
const SAVED = 'bl-race';
const KEEP = 41; // the leaderboard looks at this many

/**
 * Who has raced on this phone or computer: a random number each, which is all the
 * leaderboard knows them by. The first is who is racing now, and is empty when
 * that is someone new.
 */
function players(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(SAVED) ?? '[]');
    return Array.isArray(saved) ? saved.filter((p) => typeof p === 'string') : [];
  } catch {
    return []; // storage is off; times count, but the next visit is a new player
  }
}

export const player = (): string | null => players()[0] || null;

/** Makes `now` the one racing. The others stay, so whoever is number 1 can still see their code here. */
export function setPlayer(now: string) {
  try {
    const others = players().filter((p) => p && p !== now);
    localStorage.setItem(SAVED, JSON.stringify([now, ...others].slice(0, KEEP)));
  } catch {
    // storage is off
  }
}

export async function ask<T extends { ok: true }>(body: Record<string, unknown>): Promise<T | Refused> {
  try {
    const answer = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return (await answer.json()) as T | Refused;
  } catch {
    return { ok: false, error: 'busy' };
  }
}

export type Standing = BoardAnswer & Pick<Seen, 'me' | 'first'>;

/** The leaderboard, and how whoever races here stands on it. Null when it doesn't answer. */
export async function load(): Promise<Standing | null> {
  const [now = '', ...others] = players();
  const known = now || others.length;
  try {
    const [answer, seen] = await Promise.all([
      fetch(API),
      known ? ask<Seen>({ do: 'me', player: now || null, others }) : null,
    ]);
    if (!answer.ok) return null;
    const board = (await answer.json()) as BoardAnswer;
    return seen?.ok ? { ...board, ...seen.board, me: seen.me, first: seen.first } : { ...board, me: null, first: null };
  } catch {
    return null;
  }
}

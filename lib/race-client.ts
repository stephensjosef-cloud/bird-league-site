// How the pages talk to the race leaderboard (cloudflare/race.ts).

import type { BoardAnswer, Refused, Seen } from './race';

const API = '/api/race';
const SAVED = 'bl-race';
const KEEP = 41; // the leaderboard looks at this many
/** A connection that hangs this long is not coming back. */
const GIVE_UP_MS = 12_000;

/** Who has raced, when the browser's storage is off: the page remembers until it is closed. */
let unsaved: string[] | null = null;

/**
 * Who has raced on this phone or computer: a random number each, which is all the
 * leaderboard knows them by. The first is who is racing now, and is empty when
 * that is someone new.
 */
function players(): string[] {
  if (unsaved) return unsaved;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(SAVED) ?? '[]');
    return Array.isArray(saved) ? saved.filter((p) => typeof p === 'string') : [];
  } catch {
    return []; // storage is off, and the next visit is a new player
  }
}

export const player = (): string | null => players()[0] || null;

/** Makes `now` the one racing. The others stay, so whoever is number 1 can still see their code here. */
export function setPlayer(now: string) {
  const all = [now, ...players().filter((p) => p && p !== now)].slice(0, KEEP);
  try {
    localStorage.setItem(SAVED, JSON.stringify(all));
    unsaved = null;
  } catch {
    unsaved = all;
  }
}

/** One question to the leaderboard. Throws when no answer comes, or none in time. */
async function read(init?: RequestInit): Promise<{ ok: boolean; body: unknown }> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), GIVE_UP_MS);
  try {
    const answer = await fetch(API, { ...init, signal: stop.signal });
    return { ok: answer.ok, body: await answer.json() };
  } finally {
    clearTimeout(timer);
  }
}

export async function ask<T extends { ok: true }>(body: Record<string, unknown>): Promise<T | Refused> {
  try {
    const answer = await read({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return answer.body as T | Refused;
  } catch {
    return { ok: false, error: 'busy' };
  }
}

export type Standing = BoardAnswer & Pick<Seen, 'me' | 'first'>;

/**
 * The leaderboard, and how whoever races here stands on it. Null when it doesn't answer. When only
 * the second part doesn't, `me` and `first` are left out, so what the page knew about them stays.
 */
export async function load(): Promise<(BoardAnswer & Partial<Standing>) | null> {
  const [now = '', ...others] = players();
  const known = now || others.length;
  try {
    const [answer, seen] = await Promise.all([
      read(),
      known ? ask<Seen>({ do: 'me', player: now || null, others }) : null,
    ]);
    if (!answer.ok) return null;
    const board = answer.body as BoardAnswer;
    if (!seen) return { ...board, me: null, first: null };
    return seen.ok ? { ...board, ...seen.board, me: seen.me, first: seen.first } : board;
  } catch {
    return null;
  }
}

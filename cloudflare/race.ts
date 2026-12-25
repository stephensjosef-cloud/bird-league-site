// The leaderboard behind birdleague.app/race.
//
// It deals ten birds, starts the clock, and works out the time itself from the
// taps, so a page can't simply claim one. A time can never be shorter than the
// wait this end measured, give or take a slow connection.
//
//   GET  /api/race                                    the leaderboard
//   POST /api/race {"do":"deal","player":...}         ten birds, a pass and who is playing
//   POST /api/race {"do":"go","pass":...}             the paintings are in: 3, 2, 1
//   POST /api/race {"do":"finish","pass":...,"player":...,"taps":[...]}
//   POST /api/race {"do":"sign","player":...,"letters":"JAY"}
//   POST /api/race {"do":"me","player":...,"others":[...]}
//
// What it keeps: three letters, the best time, when it was set, its taps, a code,
// and a scrambled copy of a random number that the player's own browser holds. No
// name, email or address.
//
// The launch race ends when January 1, 2027 begins in California (lib/race.ts).
// Races started before then count, and can be signed for twenty minutes. New ones
// go to a board of their own, "after", and the launch board stays as it finished.
//
// None of this can tell a careful program from a fast person. That is why the
// rules ask number 1 for a video before the shirt goes out.
//
// The test address (workers.dev) and localhost use a practice board.
//
// To stop new races at once, no rebuild: add the runtime variable RACE = off in
// the Worker's settings. The leaderboard keeps showing.
//
// To check the winner, or take out a line, in the dashboard's Durable Objects >
// RaceBoard > Data Studio, open the object named "launch-2027":
//   SELECT * FROM players WHERE letters IS NOT NULL ORDER BY ms, at LIMIT 10;
//   DELETE FROM players WHERE code = '......';
// `taps` holds every tap of that race, in milliseconds. A line taken out leaves the
// page within a minute, and whoever is number 1 then sees the code on theirs.

import { DurableObject } from 'cloudflare:workers';
import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { BIRDS } from '../lib/guess-birds';
import {
  check,
  CLOSES_AT,
  COUNT_IN_MS,
  letters as clean,
  RACE_BIRDS,
  SETTLES_AT,
  TOP,
  WRONG_MS,
  type Board,
  type Dealt,
  type Finished,
  type First,
  type Mine,
  type RaceError,
  type Refused,
  type Row,
  type Seen,
  type Started,
} from '../lib/race';
import { senderOf } from './sender';

export interface RaceEnv {
  RACE_BOARD: DurableObjectNamespace<RaceBoard>;
  RACE?: string;
}

const LAUNCH = 'launch-2027';
const AFTER = 'after';
const PRACTICE = 'practice';

/**
 * Races a day (UTC, as Cloudflare counts), each up to four rows written. The free plan
 * allows 100,000 rows a day, and from January 1 /firstbird may need 60,000 of them.
 */
const DAILY = 15_000;
const DAILY_AFTER = 6_000;
/** Races one internet connection may start. A family, a class or a cafe shares one. */
const PER_HOUR = 300;
const PER_DAY = 800;
/** Times one connection may change its letters in an hour. */
const SIGNS = 60;
/** From being dealt birds to having the paintings: a slow phone gets this long, and no longer to study them. */
const TO_LOAD_MS = 60_000;
const TO_FINISH_MS = 15 * 60_000;
/** How much of the wait between "go" and "finish" can be the connection rather than the player. */
const CONNECTION_MS = 1_000;
/** Other players one phone or computer can hold. */
const OTHERS = 40;

const refused = (error: RaceError): Refused => ({ ok: false, error });
const hash = (player: string) => createHash('sha256').update(player).digest('base64url');
const CODE = 'ACDEFGHJKLMNPQRTUVWXY34679'; // none that look alike

export class RaceBoard extends DurableObject<RaceEnv> {
  private key = '';
  private boardNow: { at: number; board: Board } | null = null;
  // What each connection has done this hour and today. In memory only, never written down.
  private counts = new Map<string, number>();
  private countsHour = 0;

  constructor(ctx: DurableObjectState, env: RaceEnv) {
    super(ctx, env);
    const { sql } = ctx.storage;
    sql.exec(
      `CREATE TABLE IF NOT EXISTS players
         (id TEXT PRIMARY KEY, letters TEXT, ms INTEGER, wrong INTEGER, at INTEGER, code TEXT, taps TEXT) WITHOUT ROWID`,
    );
    sql.exec('CREATE INDEX IF NOT EXISTS fastest ON players (ms, at)');
    // A race that has started, and how it ended. A pass works once.
    sql.exec(
      `CREATE TABLE IF NOT EXISTS races
         (id TEXT PRIMARY KEY, started INTEGER, player TEXT, ms INTEGER, wrong INTEGER, best INTEGER) WITHOUT ROWID`,
    );
    sql.exec('CREATE TABLE IF NOT EXISTS days (day INTEGER PRIMARY KEY, races INTEGER)');
    sql.exec('CREATE TABLE IF NOT EXISTS secret (id INTEGER PRIMARY KEY, key TEXT)');
    const [row] = sql.exec<{ key: string }>('SELECT key FROM secret').toArray();
    this.key = row?.key ?? randomBytes(32).toString('base64url');
    if (!row) sql.exec('INSERT INTO secret (id, key) VALUES (1, ?)', this.key);
  }

  private sign(text: string): string {
    return createHmac('sha256', this.key).update(text).digest('base64url');
  }

  /** The birds in a pass this board gave out, or null. */
  private open(pass: string): { id: string; dealt: number; birds: number[] } | null {
    const [body = '', signature = ''] = pass.split('.');
    const given = Buffer.from(signature);
    const right = Buffer.from(this.sign(body));
    if (given.length !== right.length || !timingSafeEqual(given, right)) return null;
    const [id, dealt, birds] = Buffer.from(body, 'base64url').toString().split('|');
    return { id, dealt: Number(dealt), birds: birds.split(',').map(Number) };
  }

  /** Counts one more of `what` from this connection, unless it has had its share. */
  private allow(what: string, sender: string, most: number, days = false): boolean {
    const now = Date.now();
    const hour = Math.floor(now / 3_600_000);
    if (hour !== this.countsHour) {
      const today = `day ${Math.floor(hour / 24)}`;
      for (const key of this.counts.keys()) if (!key.startsWith(today)) this.counts.delete(key);
      this.countsHour = hour;
    }
    const key = `${days ? `day ${Math.floor(hour / 24)}` : 'hour'} ${what} ${sender}`;
    const n = this.counts.get(key) ?? 0;
    if (n >= most) return false;
    this.counts.set(key, n + 1);
    return true;
  }

  deal(sender: string, given: string | null): Dealt | Refused {
    // The hour first: a try it turns down uses up none of the day.
    if (!this.allow('deal', sender, PER_HOUR) || !this.allow('deal', sender, PER_DAY, true)) return refused('too_many');
    const now = Date.now();
    const left = BIRDS.map((_, i) => i + 1);
    const birds = Array.from({ length: RACE_BIRDS }, () => left.splice(randomInt(left.length), 1)[0]);
    const body = Buffer.from([randomBytes(9).toString('base64url'), now, birds.join(',')].join('|')).toString('base64url');
    return { ok: true, birds, pass: `${body}.${this.sign(body)}`, player: given ?? randomBytes(18).toString('base64url') };
  }

  go(pass: string, daily: number): Started | Refused {
    const race = this.open(pass);
    if (!race) return refused('bad');
    const now = Date.now();
    if (now - race.dealt > TO_LOAD_MS) return refused('late');
    const { sql } = this.ctx.storage;
    if (sql.exec('SELECT 1 FROM races WHERE id = ?', race.id).toArray().length) return refused('late');

    const day = Math.floor(now / 86_400_000);
    const [today] = sql.exec<{ races: number }>('SELECT races FROM days WHERE day = ?', day).toArray();
    if ((today?.races ?? 0) >= daily) return refused('full');
    this.ctx.storage.transactionSync(() => {
      sql.exec('INSERT INTO days (day, races) VALUES (?, 1) ON CONFLICT (day) DO UPDATE SET races = races + 1', day);
      sql.exec('INSERT INTO races (id, started) VALUES (?, ?)', race.id, now + COUNT_IN_MS);
      if (!today) sql.exec('DELETE FROM races WHERE started < ?', now - 86_400_000); // yesterday's
    });
    return { ok: true };
  }

  finish(pass: string, taps: unknown, player: string): Finished | Refused {
    const race = this.open(pass);
    if (!race) return refused('bad');
    const { sql } = this.ctx.storage;
    const id = hash(player);
    const now = Date.now();
    const [row] = sql
      .exec<{ started: number; player: string | null; ms: number; wrong: number; best: number }>(
        'SELECT started, player, ms, wrong, best FROM races WHERE id = ?',
        race.id,
      )
      .toArray();
    const answer = (ms: number, wrong: number, best: boolean): Finished => ({
      ok: true, ms, wrong, best, me: this.mine(player)!, board: this.board(),
    });
    // Asked again, because the first answer got lost on the way.
    if (row?.player === id && this.player(player)) return answer(row.ms, row.wrong, row.best === 1);
    if (!row || row.player || now - row.started > TO_FINISH_MS) return refused('late');
    const played = check(race.birds, taps);
    // The clock on the page can't have run longer than the time that has passed here.
    if (!played || played.clock > now - row.started + 250) return refused('bad');

    const ms = Math.round(Math.max(played.clock, now - row.started - CONNECTION_MS)) + played.wrong * WRONG_MS;
    const known = this.player(player);
    const best = !known || ms < known.ms;
    this.ctx.storage.transactionSync(() => {
      sql.exec('UPDATE races SET player = ?, ms = ?, wrong = ?, best = ? WHERE id = ?', id, ms, played.wrong, best ? 1 : 0, race.id);
      if (!known) {
        const code = Array.from({ length: 6 }, () => CODE[randomInt(CODE.length)]).join('');
        sql.exec(
          'INSERT INTO players (id, letters, ms, wrong, at, code, taps) VALUES (?, NULL, ?, ?, ?, ?, ?)',
          id, ms, played.wrong, now, code, JSON.stringify(taps),
        );
      } else if (best) {
        sql.exec('UPDATE players SET ms = ?, wrong = ?, at = ?, taps = ? WHERE id = ?', ms, played.wrong, now, JSON.stringify(taps), id);
      }
    });
    if (best) this.boardNow = null;
    return answer(ms, played.wrong, best);
  }

  /** Whether this player has a time here that still needs letters. */
  unsigned(player: string): boolean {
    return this.player(player)?.letters === null;
  }

  putLetters(player: string, typed: string, sender: string): Seen | Refused {
    if (!this.allow('sign', sender, SIGNS)) return refused('too_many');
    if (!this.player(player)) return refused('late');
    const letters = clean(typed);
    if (!letters) return refused('letters');
    this.ctx.storage.sql.exec('UPDATE players SET letters = ? WHERE id = ?', letters, hash(player));
    this.boardNow = null;
    return this.me(player, []);
  }

  /** `others` have raced on the same phone or computer. */
  me(player: string | null, others: string[]): Seen {
    return {
      ok: true,
      me: player ? this.mine(player) : null,
      first: this.first(player ? [player, ...others] : others),
      board: this.board(),
    };
  }

  /** Number 1's code, for the phone or computer they raced on. */
  private first(players: string[]): First | null {
    const [top] = this.ctx.storage.sql
      .exec<{ id: string; letters: string; code: string }>(
        'SELECT id, letters, code FROM players WHERE letters IS NOT NULL ORDER BY ms, at LIMIT 1',
      )
      .toArray();
    return top && players.some((p) => hash(p) === top.id) ? { letters: top.letters, code: top.code } : null;
  }

  private player(player: string) {
    return this.ctx.storage.sql
      .exec<{ letters: string | null; ms: number; at: number }>(
        'SELECT letters, ms, at FROM players WHERE id = ?',
        hash(player),
      )
      .toArray()[0];
  }

  /** Where a player's best stands among everyone who has signed. */
  private mine(player: string): Mine | null {
    const row = this.player(player);
    if (!row) return null;
    const { ahead } = this.ctx.storage.sql
      .exec<{ ahead: number }>(
        'SELECT COUNT(*) AS ahead FROM players WHERE letters IS NOT NULL AND (ms < ? OR (ms = ? AND at < ?))',
        row.ms, row.ms, row.at,
      )
      .one();
    return { rank: ahead + 1, letters: row.letters, ms: row.ms };
  }

  board(): Board {
    // Read again now and then, in case a line was taken out by hand.
    if (this.boardNow && Date.now() - this.boardNow.at < 45_000) return this.boardNow.board;
    const { sql } = this.ctx.storage;
    const top: Row[] = sql
      .exec<{ letters: string; ms: number }>(
        `SELECT letters, ms FROM players WHERE letters IS NOT NULL ORDER BY ms, at LIMIT ${TOP}`,
      )
      .toArray()
      .map(({ letters, ms }, i) => ({ rank: i + 1, letters, ms }));
    const { players } = sql.exec<{ players: number }>('SELECT COUNT(*) AS players FROM players WHERE letters IS NOT NULL').one();
    const board = { top, players };
    this.boardNow = { at: Date.now(), board };
    return board;
  }
}

const json = (body: unknown, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': cache } });

const STATUS: Record<RaceError, number> = { bad: 400, letters: 400, late: 410, too_many: 429, full: 503, busy: 503 };
const refuse = (error: RaceError, status = STATUS[error]) => json(refused(error), status);

// Each Worker keeps the leaderboard for a few seconds, so a crowd reading it
// wakes the object a handful of times a minute instead of once each.
const KEEP_FOR = 10_000;
const kept = new Map<string, { at: number; body: unknown }>();

/** Ten birds of taps, with room to spare. */
const LONGEST = 8_000;

export async function raceAnswer(request: Request, env: RaceEnv): Promise<Response> {
  const url = new URL(request.url);
  const practice = url.hostname.endsWith('.workers.dev') || url.hostname === 'localhost';
  const board = (name: string) => env.RACE_BOARD.get(env.RACE_BOARD.idFromName(name));
  const current = practice ? PRACTICE : Date.now() < CLOSES_AT ? LAUNCH : AFTER;
  try {
    if (request.method === 'GET') {
      const now = Date.now();
      let entry = kept.get(current);
      if (!entry || now - entry.at > KEEP_FOR) {
        const body = await board(current).board();
        const winner = current !== AFTER ? undefined : now < SETTLES_AT ? 'soon' : ((await board(LAUNCH).board()).top[0] ?? null);
        entry = { at: now, body: { ...body, winner } };
        kept.set(current, entry);
      }
      return json(entry.body, 200, 'public, max-age=5');
    }
    if (request.method !== 'POST') return refuse('bad', 405);
    // Only this site's own page may race: another site's page cannot send both of these.
    if (request.headers.get('origin') !== url.origin) return refuse('bad', 403);
    if (!request.headers.get('content-type')?.startsWith('application/json')) return refuse('bad', 415);
    if (Number(request.headers.get('content-length') ?? 0) > LONGEST) return refuse('bad', 413);

    let asked: Record<string, unknown>;
    try {
      const body: unknown = JSON.parse((await request.text()).slice(0, LONGEST));
      if (!body || typeof body !== 'object') return refuse('bad');
      asked = body as Record<string, unknown>;
    } catch {
      return refuse('bad');
    }
    const isPlayer = (p: unknown): p is string => typeof p === 'string' && /^[\w-]{24}$/.test(p);
    const player = isPlayer(asked.player) ? asked.player : null;
    if ((asked.do === 'deal' || asked.do === 'go') && env.RACE === 'off') return refuse('full');

    if (asked.do === 'deal') {
      const dealt = (await board(current).deal(senderOf(request, 3), player)) as Dealt | Refused;
      // The pass names its board, so a race started before midnight finishes on the launch one.
      return dealt.ok ? json({ ...dealt, pass: `${current}:${dealt.pass}` }) : refuse(dealt.error);
    }
    if (asked.do === 'go' || asked.do === 'finish') {
      const [name = '', pass = ''] = typeof asked.pass === 'string' ? asked.pass.split(':') : [];
      if (!(practice ? [PRACTICE] : [LAUNCH, AFTER]).includes(name)) return refuse('bad');
      if (asked.do === 'go') {
        // The launch race can't be joined after midnight with birds dealt before it.
        if (name !== current) return refuse('late');
        const answer = (await board(name).go(pass, name === AFTER ? DAILY_AFTER : DAILY)) as Started | Refused;
        return answer.ok ? json(answer) : refuse(answer.error);
      }
      if (!player) return refuse('bad');
      const answer = (await board(name).finish(pass, asked.taps, player)) as Finished | Refused;
      if (!answer.ok) return refuse(answer.error);
      if (answer.best) kept.delete(name);
      return json(answer);
    }
    // Someone who raced before midnight, or started just before it, still has to sign the launch board.
    const unsignedLaunch = async () => current === AFTER && Date.now() < SETTLES_AT && player !== null && (await board(LAUNCH).unsigned(player));
    if (asked.do === 'sign') {
      if (!player) return refuse('bad');
      const last = await unsignedLaunch();
      const answer = (await board(last ? LAUNCH : current).putLetters(player, String(asked.letters), senderOf(request, 3))) as Seen | Refused;
      if (!answer.ok) return refuse(answer.error);
      kept.delete(current);
      return json(last ? { ...answer, first: null } : answer); // the code waits until the last times are in
    }
    if (asked.do === 'me') {
      const others = (Array.isArray(asked.others) ? asked.others : []).filter(isPlayer).slice(0, OTHERS);
      if (await unsignedLaunch()) return json({ ...((await board(LAUNCH).me(player, [])) as Seen), first: null });
      const seen = (await board(current).me(player, others)) as Seen;
      if (current !== AFTER) return json(seen);
      // Once it is over, the prize is the launch winner's and nobody else's.
      const { first } = Date.now() < SETTLES_AT ? { first: null } : ((await board(LAUNCH).me(player, others)) as Seen);
      return json({ ...seen, first });
    }
    return refuse('bad');
  } catch (error) {
    // The free plan's daily limit, or the object restarting.
    console.error('race leaderboard did not answer', error);
    return refuse('busy');
  }
}

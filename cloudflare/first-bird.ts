// The count behind birdleague.app/firstbird (FIRST-BIRD-WEB-1).
//
// It keeps counts and nothing else: how many people added a bird, in a county,
// in an hour. There is no row for a person. It has its own storage here and
// never touches the game's database.
//
//   GET  /api/first-bird              everything the map draws
//   GET  /api/first-bird?place=CA-097 one county, city, state or province
//   POST /api/first-bird              {"bird":"House Finch","place":"CA-097","tap":"<a random word>"}
//   POST /api/first-bird              {"undo":"<the pass from the answer to an add>"}
//
// The test address (workers.dev) and localhost use a separate practice count that
// is always open, so the real page can be tried for real before January 1.
//
// The free plan's daily allowances (100,000 requests, 100,000 rows written) are
// shared with the invite links, so each count stops for the day at DAILY birds.
//
// To stop new birds at once, no rebuild: add the runtime variable
// FIRST_BIRD = off in the Worker's settings. The map keeps showing.
//
// To take out a flood of bad entries, in the dashboard's Durable Objects > FirstBird >
// Data Studio, open the object named "2027":
//   DELETE FROM tally WHERE bird = '...' AND place = '...' AND hour = 2027010115;
//   DELETE FROM saved;
// The second line makes it count again from the hours, on the next visit.

import { DurableObject } from 'cloudflare:workers';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { CLOSES_AT, OPENS_AT, YEAR, type AddAnswer, type AddError, type UndoAnswer } from '../lib/first-bird/rules';
import { isBird, isPlace, Tally, type SavedTally } from '../lib/first-bird/tally';
import { senderOf } from './sender';

export interface FirstBirdEnv {
  FIRST_BIRD_COUNT: DurableObjectNamespace<FirstBird>;
  FIRST_BIRD?: string;
}

const PRACTICE = 'practice';
/** Birds one internet connection may add in an hour. A family, a class or a cafe shares one. */
const PER_CONNECTION = 40;
/** Birds a day (UTC, as Cloudflare counts). Two rows are written for each. */
const DAILY = 30_000;
const DAILY_PRACTICE = 1_000;
const UNDO_FOR = 10 * 60_000;
/** The last taps it knows, for one that comes again because its answer got lost on the way. */
const RECENT = 500;

const hourKey = (now: number): number => Number(new Date(now).toISOString().slice(0, 13).replace(/\D/g, ''));
const dayOf = (hour: number): number => Math.floor(hour / 100);

type SavedRow = { counts: string; day: number; added: number };

export class FirstBird extends DurableObject<FirstBirdEnv> {
  private tally = new Tally();
  private day = 0;
  private added = 0;
  private boardText: string | null = null;
  // How many birds each connection has added this hour. In memory only, never
  // written down, and gone when the hour turns or the object sleeps.
  private senders = new Map<string, number>();
  private sendersHour = 0;
  // The random word each of the last taps came with, and the pass its bird got. In memory only, like the senders.
  private recent = new Map<string, string>();

  constructor(ctx: DurableObjectState, env: FirstBirdEnv) {
    super(ctx, env);
    const { sql } = ctx.storage;
    sql.exec(
      'CREATE TABLE IF NOT EXISTS tally (hour INTEGER, place TEXT, bird TEXT, n INTEGER, PRIMARY KEY (hour, place, bird)) WITHOUT ROWID',
    );
    sql.exec('CREATE TABLE IF NOT EXISTS saved (id INTEGER PRIMARY KEY, counts TEXT, day INTEGER, added INTEGER)');
    // For undo: the key that signs a pass, and the passes already used.
    sql.exec('CREATE TABLE IF NOT EXISTS undo (id TEXT PRIMARY KEY) WITHOUT ROWID');
    this.read();
  }

  /**
   * The object sleeps between visitors and wakes often, so it reads one saved row
   * rather than every hour. With no saved row it counts again from the hours.
   */
  private read(): void {
    const { sql } = this.ctx.storage;
    this.tally = new Tally();
    this.boardText = null;
    const [saved] = sql.exec<SavedRow>('SELECT counts, day, added FROM saved WHERE id = 1').toArray();
    if (saved) {
      this.tally = Tally.from(JSON.parse(saved.counts) as SavedTally);
      this.day = saved.day;
      this.added = saved.added;
      return;
    }
    for (const { place, bird, n } of sql.exec<{ place: string; bird: string; n: number }>(
      'SELECT place, bird, SUM(n) AS n FROM tally GROUP BY place, bird',
    )) {
      this.tally.add(bird, place, n);
    }
    this.save();
  }

  /** After a clean-up by hand the saved row is gone; never answer from, or save, what was in memory. */
  private fresh(): void {
    if (this.ctx.storage.sql.exec('SELECT 1 FROM saved WHERE id = 1').toArray().length === 0) this.read();
  }

  private save(): void {
    this.ctx.storage.sql.exec(
      `INSERT INTO saved (id, counts, day, added) VALUES (1, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET counts = excluded.counts, day = excluded.day, added = excluded.added`,
      JSON.stringify(this.tally.save()),
      this.day,
      this.added,
    );
  }

  /** Changes the count by one and stores it: both writes land together, or neither and nothing changes. */
  private change(hour: number, place: string, bird: string, by: 1 | -1, also?: () => void): boolean {
    const { sql } = this.ctx.storage;
    try {
      this.ctx.storage.transactionSync(() => {
        this.tally.add(bird, place, by);
        this.added += by === 1 ? 1 : 0;
        if (by === 1) {
          sql.exec(
            'INSERT INTO tally (hour, place, bird, n) VALUES (?, ?, ?, 1) ON CONFLICT (hour, place, bird) DO UPDATE SET n = n + 1',
            hour,
            place,
            bird,
          );
        } else {
          sql.exec('UPDATE tally SET n = n - 1 WHERE hour = ? AND place = ? AND bird = ? AND n > 0', hour, place, bird);
        }
        also?.();
        this.save();
      });
      this.boardText = null;
      return true;
    } catch (error) {
      console.error('first bird not saved', error);
      try {
        this.read();
      } catch {
        this.ctx.abort('storage is not answering'); // the next visitor starts it again
      }
      return false;
    }
  }

  board(): string {
    this.fresh();
    return (this.boardText ??= JSON.stringify(this.tally.board()));
  }

  place(place: string): string {
    this.fresh();
    return JSON.stringify(this.tally.placeBoard(place));
  }

  add(bird: string, place: string, sender: string, practice: boolean, tap: string | null): AddAnswer {
    this.fresh();
    const now = Date.now();
    const hour = hourKey(now);
    const answer = (pass: string): AddAnswer => ({
      ok: true,
      board: this.tally.board(),
      here: this.tally.placeBoard(place),
      undo: `${Buffer.from(pass).toString('base64url')}.${this.sign(pass)}`,
    });
    // Tapped again, because the first answer got lost on the way: the bird is on the map already.
    const word = tap && `${tap} ${place} ${bird}`;
    const before = word && this.recent.get(word);
    if (before) return answer(before);
    if (hour !== this.sendersHour) {
      this.senders.clear();
      this.sendersHour = hour;
    }
    if (dayOf(hour) !== this.day) {
      this.day = dayOf(hour);
      this.added = 0;
    }
    if (this.added >= (practice ? DAILY_PRACTICE : DAILY)) return { ok: false, error: 'full' };
    const sent = this.senders.get(sender) ?? 0;
    if (sent >= PER_CONNECTION) return { ok: false, error: 'too_many' };

    if (!this.change(hour, place, bird, 1)) return { ok: false, error: 'busy' };
    this.senders.set(sender, sent + 1);
    const pass = [now + UNDO_FOR, hour, place, bird, randomBytes(9).toString('base64url')].join('|');
    if (word) {
      this.recent.set(word, pass);
      if (this.recent.size > RECENT) this.recent.delete(this.recent.keys().next().value!);
    }
    return answer(pass);
  }

  /** Takes back one bird, once, with the pass its own add was given. */
  undo(undo: string): UndoAnswer {
    this.fresh();
    const [body = '', signature = ''] = undo.split('.');
    const pass = Buffer.from(body, 'base64url').toString();
    const given = Buffer.from(signature);
    const right = Buffer.from(this.sign(pass));
    if (given.length !== right.length || !timingSafeEqual(given, right)) return { ok: false, error: 'bad' };
    const [until, hour, place, bird, id] = pass.split('|');
    const { sql } = this.ctx.storage;
    // Asked again, because the first answer got lost on the way: it is off the map already.
    if (sql.exec('SELECT 1 FROM undo WHERE id = ?', id).toArray().length) return { ok: true, board: this.tally.board() };
    if (Date.now() > Number(until)) return { ok: false, error: 'too_late' };
    const done = this.change(Number(hour), place, bird, -1, () => sql.exec('INSERT INTO undo (id) VALUES (?)', id));
    return done ? { ok: true, board: this.tally.board() } : { ok: false, error: 'busy' };
  }

  private sign(pass: string): string {
    const { sql } = this.ctx.storage;
    let [row] = sql.exec<{ id: string }>("SELECT id FROM undo WHERE id LIKE 'key:%'").toArray();
    if (!row) {
      row = { id: `key:${randomBytes(32).toString('base64url')}` };
      sql.exec('INSERT INTO undo (id) VALUES (?)', row.id);
    }
    return createHmac('sha256', row.id).update(pass).digest('base64url');
  }
}

const json = (body: string, status = 200, cache = 'no-store') =>
  new Response(body, { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': cache } });

const refuse = (error: AddError, status: number) => json(JSON.stringify({ ok: false, error }), status);

// Each Worker keeps the last answer for a few seconds, so a crowd reading the
// map wakes the count a handful of times a minute instead of once each.
const KEEP_FOR = 15_000;
const kept = new Map<string, { at: number; body: string }>();

async function readBoard(url: URL, count: DurableObjectStub<FirstBird>, paused: boolean): Promise<Response> {
  const place = url.searchParams.get('place');
  if (place !== null && !isPlace(place)) return refuse('bad', 400);
  const key = `${url.hostname} ${place ?? ''}`;
  const now = Date.now();
  let entry = kept.get(key);
  if (!entry || now - entry.at > KEEP_FOR) {
    entry = { at: now, body: place ? await count.place(place) : await count.board() };
    if (kept.size > 500) kept.clear();
    kept.set(key, entry);
  }
  const body = paused && !place ? entry.body.replace(/\}$/, ',"paused":true}') : entry.body;
  return json(body, 200, 'public, max-age=10');
}

async function change(request: Request, url: URL, count: DurableObjectStub<FirstBird>, practice: boolean): Promise<Response> {
  // Only this page may change the count: another site's page cannot send both of these.
  if (request.headers.get('origin') !== url.origin) return refuse('bad', 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return refuse('bad', 415);
  if (Number(request.headers.get('content-length') ?? 0) > 400) return refuse('bad', 413);

  let asked: { bird?: unknown; place?: unknown; tap?: unknown; undo?: unknown } | null = null;
  try {
    asked = JSON.parse((await request.text()).slice(0, 400));
  } catch {
    // Falls through to the check below.
  }
  if (!asked) return refuse('bad', 400);

  let answer: AddAnswer | UndoAnswer;
  if (typeof asked.undo === 'string') {
    answer = (await count.undo(asked.undo)) as UndoAnswer;
  } else {
    if (!isBird(asked.bird) || !isPlace(asked.place)) return refuse('bad', 400);
    const now = Date.now();
    if (!practice && now < OPENS_AT) return refuse('not_open', 403);
    if (!practice && now >= CLOSES_AT) return refuse('closed', 403);
    const tap = typeof asked.tap === 'string' && /^[\w-]{16,40}$/.test(asked.tap) ? asked.tap : null;
    answer = (await count.add(asked.bird, asked.place, senderOf(request), practice, tap)) as AddAnswer;
  }
  if (!answer.ok) return refuse(answer.error, STATUS[answer.error] ?? 503);
  kept.clear(); // so a reload shows the change
  return json(JSON.stringify(answer));
}

const STATUS: Partial<Record<AddError, number>> = { bad: 400, too_late: 410, too_many: 429 };

export async function firstBirdAnswer(request: Request, env: FirstBirdEnv): Promise<Response> {
  const url = new URL(request.url);
  const practice = url.hostname.endsWith('.workers.dev') || url.hostname === 'localhost';
  const paused = env.FIRST_BIRD === 'off';
  const count = env.FIRST_BIRD_COUNT.get(env.FIRST_BIRD_COUNT.idFromName(practice ? PRACTICE : String(YEAR)));
  try {
    if (request.method === 'GET') return await readBoard(url, count, paused);
    if (request.method !== 'POST') return refuse('bad', 405);
    return paused ? refuse('paused', 503) : await change(request, url, count, practice);
  } catch (error) {
    // The free plan's daily limit, or the count restarting.
    console.error('first bird count did not answer', error);
    return refuse('busy', 503);
  }
}

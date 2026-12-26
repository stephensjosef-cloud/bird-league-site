// The site's own counter (SITE-COUNT-1): how many times each page was opened,
// which buttons were pressed, and what kind of link brought visits here.
//
// It keeps totals per day (in California) and nothing about a person: no cookie,
// no address, no number for a visitor. What can be counted is the list in
// lib/count.ts, so nothing typed in or in an invite link can end up here.
//
//   POST /api/count  {"page":"/","from":"Google"}        a page was opened
//   POST /api/count  {"page":"/","press":"App Store"}    a button was pressed
//   GET  /api/count  Authorization: Bearer <the key>     every total
//
// The key isn't in this repo, only its fingerprint (READERS). To change it, put
// the new key's SHA-256 there.
//
// The free plan's daily allowances (100,000 requests, 100,000 rows written) are
// shared with the invite links, so counting stops for the day at DAILY messages.
// The pages never wait on this and work the same without it.
//
// To stop counting at once, no rebuild: add the runtime variable COUNT = off in
// the Worker's settings. The test address and localhost count apart, for practice,
// and anyone can read that count.

import { DurableObject } from 'cloudflare:workers';
import { createHash, timingSafeEqual } from 'node:crypto';
import { dayIn, isRobot, isTag, linesOf, OTHER_TAG, type Line } from '../lib/count';
import { senderOf } from './sender';

export interface CountEnv {
  SITE_COUNT: DurableObjectNamespace<SiteCount>;
  COUNT?: string;
}

/** SHA-256 of the key that reads the real count. */
const READERS = '2cc55e075104390b038393d3a680f4963c3b84539faa0e107bd60ea6ef927b47';
/** Messages a day. Each writes one or two rows. */
const DAILY = 20_000;
/** Messages one internet connection may send in an hour. A school or an office shares one. */
const PER_CONNECTION = 600;
/** Different link tags a day. Anyone can make one up, so the rest go under one name. */
const TAGS = 60;
const LONGEST = 200;

type Row = { day: number; kind: string; page: string; what: string; n: number };

export class SiteCount extends DurableObject<CountEnv> {
  private day = 0;
  private messages = 0;
  private tags = new Set<string>();
  // How many messages each connection sent this hour. In memory only, never
  // written down, and gone when the hour turns or the object sleeps.
  private senders = new Map<string, number>();
  private hour = 0;

  constructor(ctx: DurableObjectState, env: CountEnv) {
    super(ctx, env);
    ctx.storage.sql.exec(
      'CREATE TABLE IF NOT EXISTS totals (day INTEGER, kind TEXT, page TEXT, what TEXT, n INTEGER, PRIMARY KEY (day, kind, page, what)) WITHOUT ROWID',
    );
  }

  /** The object sleeps between visitors, so what it knows about today is read back from the totals. */
  private startDay(day: number): void {
    const { sql } = this.ctx.storage;
    this.day = day;
    this.messages = sql.exec<{ n: number }>("SELECT COALESCE(SUM(n), 0) AS n FROM totals WHERE day = ? AND kind <> 'from'", day).one().n;
    this.tags = new Set(
      sql
        .exec<{ what: string }>("SELECT DISTINCT what FROM totals WHERE day = ? AND kind = 'from' AND what LIKE 'tag:%'", day)
        .toArray()
        .map((row) => row.what),
    );
  }

  add(lines: Line[], sender: string): void {
    const now = Date.now();
    const day = dayIn(now);
    if (day !== this.day) this.startDay(day);
    const hour = Math.floor(now / 3_600_000);
    if (hour !== this.hour) {
      this.senders.clear();
      this.hour = hour;
    }
    const sent = this.senders.get(sender) ?? 0;
    if (this.messages >= DAILY || sent >= PER_CONNECTION) return;
    this.senders.set(sender, sent + 1);
    this.messages += 1;
    for (const [kind, page, asked] of lines) {
      let what = asked;
      if (kind === 'from' && isTag(what) && !this.tags.has(what)) {
        if (this.tags.size >= TAGS) what = OTHER_TAG;
        else this.tags.add(what);
      }
      this.ctx.storage.sql.exec(
        'INSERT INTO totals (day, kind, page, what, n) VALUES (?, ?, ?, ?, 1) ON CONFLICT (day, kind, page, what) DO UPDATE SET n = n + 1',
        day,
        kind,
        page,
        what,
      );
    }
  }

  totals(since: number): Row[] {
    return this.ctx.storage.sql.exec<Row>('SELECT day, kind, page, what, n FROM totals WHERE day >= ? ORDER BY day, kind, page, what', since).toArray();
  }
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const refuse = (status: number) => json({ ok: false }, status);

const mayRead = (request: Request): boolean => {
  const key = request.headers.get('authorization')?.replace(/^Bearer /, '') ?? '';
  return timingSafeEqual(createHash('sha256').update(key).digest(), Buffer.from(READERS, 'hex'));
};

export async function countAnswer(request: Request, env: CountEnv): Promise<Response> {
  const url = new URL(request.url);
  const practice = url.hostname.endsWith('.workers.dev') || url.hostname === 'localhost';
  const count = env.SITE_COUNT.get(env.SITE_COUNT.idFromName(practice ? 'practice' : 'live'));
  try {
    if (request.method === 'GET') {
      if (!practice && !mayRead(request)) return refuse(401);
      const since = Number(url.searchParams.get('since') ?? 0);
      return json({ ok: true, day: dayIn(Date.now()), totals: await count.totals(Number.isInteger(since) ? since : 0) });
    }
    if (request.method !== 'POST') return refuse(405);
    // Only this site's own pages may count: another site's page cannot send both of these.
    if (request.headers.get('origin') !== url.origin) return refuse(403);
    if (!request.headers.get('content-type')?.startsWith('application/json')) return refuse(415);
    if (Number(request.headers.get('content-length') ?? 0) > LONGEST) return refuse(413);
    let lines: Line[] | null = null;
    try {
      lines = linesOf(JSON.parse((await request.text()).slice(0, LONGEST)));
    } catch {
      // Falls through to the check below.
    }
    if (!lines) return refuse(400);
    if (env.COUNT !== 'off' && !isRobot(request.headers.get('user-agent') ?? '')) await count.add(lines, senderOf(request));
    return new Response(null, { status: 204 });
  } catch (error) {
    // The free plan's daily limit, or the count restarting. Nobody is waiting for the answer.
    console.error('site count did not answer', error);
    return refuse(503);
  }
}

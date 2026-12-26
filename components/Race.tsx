'use client';

import Link from 'next/link';
import { Fragment, useEffect, useRef, useState, type FormEvent } from 'react';
import { RaceBoard, useTimeLeft } from '@/components/RaceBoard';
import { BIRDS } from '@/lib/guess-birds';
import { choices, lookBox, painting, POINTS } from '@/lib/guess';
import {
  CLAIM_BY,
  CONTACT,
  COUNT_IN_MS,
  ordinal,
  RACE_BIRDS,
  shareText,
  time,
  timeInWords,
  TOP,
  WRONG_MS,
  type Dealt,
  type Finished,
  type RaceError,
  type Seen,
  type Started,
  type Tap,
  type Taps,
} from '@/lib/race';
import { ask, load, player, setPlayer, type Standing } from '@/lib/race-client';
import game from './GuessTheBird.module.css';
import styles from './Race.module.css';

// The race on birdleague.app/race: ten birds from the guessing game, fastest
// time wins. The rules are in lib/race.ts, and the leaderboard that deals the
// birds and checks the time is cloudflare/race.ts.

/** A second tap this soon is a double tap. The next bird's names are already under the finger. */
const DOUBLE_TAP_MS = 300;

const ERRORS: Record<RaceError, string> = {
  bad: 'That race couldn’t be checked, so it doesn’t count. Start another.',
  letters: 'Pick three other letters.',
  late: 'That race took too long to count. Start another.',
  too_many: 'A lot of races have come from your connection this hour. Try again in an hour.',
  full: 'The race is closed for today. You can still play all 50 birds.',
  busy: 'The race didn’t answer. Wait a minute and try again.',
};

type Running = { birds: number[]; pass: string; player: string; from: number; taps: Taps[] };
type Over = { run: Running; taps: Taps[]; ms: number; answer: Finished | null };
type Phase =
  | { at: 'ready'; error?: string }
  | { at: 'loading' }
  | { at: 'count'; left: number }
  | { at: 'race'; run: Running }
  | { at: 'checking' }
  | { at: 'over'; over: Over };

const named = (n: number, taps: Taps | undefined) => taps?.at(-1)?.id === BIRDS[n - 1].id;
const wrongIn = (taps: Taps[]) => taps.reduce((sum, t) => sum + t.length - 1, 0);

/** Puts the next painting in the browser's hands, ready to draw. */
async function fetchPainting(n: number): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = painting(n);
  await img.decode();
  return img;
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

function Clock({ from, extra }: { from: number; extra: number }) {
  const [now, setNow] = useState(from);
  useEffect(() => {
    let frame = requestAnimationFrame(function tick() {
      setNow(performance.now());
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return <span className={styles.clock}>{time(Math.max(0, now - from) + extra).slice(0, -1)}</span>;
}

function Track({ run, onTap, onStop }: { run: Running; onTap: (tap: Tap) => void; onStop: () => void }) {
  const { birds, taps, from } = run;
  const i = taps.filter((t, k) => named(birds[k], t)).length;
  const n = birds[i];
  const tapped = taps[i] ?? [];
  const wrong = taps.reduce((sum, t, k) => sum + t.length - (k < i ? 1 : 0), 0);
  const look = Math.min(tapped.length, POINTS.length - 1);
  const last = BIRD_NAMES.get(tapped.at(-1)?.id ?? '');
  const lastTap = useRef(-DOUBLE_TAP_MS);

  return (
    <div className={game.game}>
      <div className={styles.bar}>
        <span>
          Bird {i + 1} of {RACE_BIRDS}
        </span>
        <Clock from={from} extra={wrong * WRONG_MS} />
      </div>
      <div className={`${game.picture} ${styles.picture}`} role="img" aria-label={`A close-up. It starts on ${BIRDS[n - 1].seen}.`}>
        {/* The next painting waits underneath, so it is there the moment this one is named. */}
        {birds.slice(i, i + 2).map((b, k) => {
          const box = lookBox(BIRDS[b - 1].closeUp, k === 0 ? look : 0);
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={b}
              src={painting(b)}
              alt=""
              draggable={false}
              data-state="ready"
              className={k === 0 ? undefined : styles.waiting}
              style={{ transform: `scale(${1 / box.w}) translate(${-box.x * 100}%, ${-box.y * 100}%)` }}
            />
          );
        })}
      </div>
      <p className={game.say} role="status">
        {last ? `Not ${/^[AEIOU]/.test(last) ? 'an' : 'a'} ${last}. ${WRONG_MS / 1000} seconds added.` : ''}
      </p>
      <div className={game.names}>
        {choices(n).map((b, k) => {
          const used = tapped.some((t) => t.id === b.id);
          return (
            <button
              key={k}
              type="button"
              aria-disabled={used || undefined}
              onClick={(e) => {
                if (used || e.timeStamp - lastTap.current < DOUBLE_TAP_MS) return;
                lastTap.current = e.timeStamp;
                onTap({ id: b.id, at: Math.round((e.timeStamp - from) * 10) / 10 });
              }}
            >
              {b.name.split(' ').map((word, w) => (
                <Fragment key={w}>
                  {w > 0 && ' '}
                  <span>{word}</span>
                </Fragment>
              ))}
            </button>
          );
        })}
      </div>
      <p className={styles.stop}>
        <button type="button" className={game.quiet} onClick={onStop}>
          Stop
        </button>
      </p>
    </div>
  );
}

const BIRD_NAMES = new Map(Array.from({ length: BIRDS.length }, (_, i) => choices(i + 1)).flat().map((b) => [b.id, b.name]));

/** Three letters for the leaderboard. */
function Sign({ onSigned }: { onSigned: (seen: Seen) => void }) {
  const [typed, setTyped] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const sign = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (typed.length < 3) return setError('It takes three letters.');
    setBusy(true);
    const answer = await ask<Seen>({ do: 'sign', player: player(), letters: typed });
    setBusy(false);
    if (answer.ok) onSigned(answer);
    else setError(answer.error === 'letters' ? ERRORS.letters : 'That didn’t save. Wait a minute and try again.');
  };
  return (
    <form className={styles.sign} onSubmit={sign}>
      <label htmlFor="letters">Put it on the leaderboard with three letters.</label>
      <div>
        <input
          id="letters"
          value={typed}
          onChange={(e) => setTyped(e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3))}
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          aria-describedby="letters-error"
        />
        <button type="submit">Save</button>
      </div>
      <p id="letters-error" role="alert">
        {error}
      </p>
    </form>
  );
}

/** Whose times these are, for a phone or a classroom computer that several people race on. */
function Who({ letters, onSigned, onNew }: { letters: string; onSigned: (seen: Seen) => void; onNew: () => void }) {
  const [changing, setChanging] = useState(false);
  if (changing) {
    return (
      <Sign
        onSigned={(seen) => {
          onSigned(seen);
          setChanging(false);
        }}
      />
    );
  }
  return (
    <p className={styles.who}>
      You’re racing as <b>{letters}</b>.
      <span>
        <button type="button" className={game.quiet} onClick={() => setChanging(true)}>
          Change letters
        </button>
        <button type="button" className={game.quiet} onClick={onNew}>
          Someone else’s turn
        </button>
      </span>
    </p>
  );
}

function Result(props: {
  over: Over;
  at: Standing | null | undefined;
  onSigned: (seen: Seen) => void;
  onAgain: () => void;
  onSend: () => void;
}) {
  const { over, at, onSigned, onAgain, onSend } = props;
  const { answer, ms } = over;
  const wrong = wrongIn(over.taps);
  const [sent, setSent] = useState<'copied' | 'by-hand' | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus({ preventScroll: true }), []);
  const text = shareText(ms);
  const send = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return; // they closed the share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setSent('copied');
    } catch {
      setSent('by-hand');
    }
  };
  const me = at?.me ?? null;
  // More than the clock on this page showed: the answer took longer to arrive than the leaderboard allows for.
  const slow = answer ? ms - over.taps.at(-1)!.at(-1)!.at - wrong * WRONG_MS : 0;
  return (
    <div className={styles.over}>
      <h1 ref={title} tabIndex={-1}>
        {timeInWords(ms)}
      </h1>
      <p>
        {wrong > 0 && `${wrong} wrong ${wrong === 1 ? 'name' : 'names'} added ${(wrong * WRONG_MS) / 1000} seconds. `}
        {slow > 50 && `A slow connection added ${(slow / 1000).toFixed(1)} seconds. `}
        {!answer
          ? 'It didn’t reach the leaderboard. Check your connection.'
          : me && (answer.best ? `That puts you ${ordinal(me.rank)}.` : `Your best is still ${timeInWords(me.ms)}.`)}
      </p>
      {!answer && (
        <button type="button" className={game.quiet} onClick={onSend}>
          Send it again
        </button>
      )}
      {answer && me && !me.letters && <Sign onSigned={onSigned} />}
      <button type="button" data-count="Start a race" className={game.next} onClick={onAgain}>
        Race again
      </button>
      <button type="button" data-count="Share a race time" className={game.quiet} onClick={send}>
        Send your time to a friend
      </button>
      <p role="status">
        {sent === 'copied' && 'Copied. Paste it in a text.'}
        {sent === 'by-hand' && 'Copy this into a text:'}
      </p>
      {sent === 'by-hand' && <p className={styles.byHand}>{text}</p>}
    </div>
  );
}

/** What the ten birds were, and how long each took. */
function Review({ birds, taps }: { birds: number[]; taps: Taps[] }) {
  return (
    <section className={styles.birds}>
      <h2>Your 10 birds</h2>
      <ol className={styles.review}>
        {birds.map((n, i) => {
          const spent = taps[i].at(-1)!.at - (i ? taps[i - 1].at(-1)!.at : 0);
          return (
            <li key={n}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={painting(n, true)} alt="" width={180} height={180} />
              <span>
                <b>{BIRDS[n - 1].name}</b>
                {(spent / 1000).toFixed(1)} seconds
                {taps[i].length > 1 && `, ${taps[i].length - 1} wrong`}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default function Race() {
  const [phase, setPhase] = useState<Phase>({ at: 'ready' });
  const [standing, setStanding] = useState<Standing | null>();
  const over = useTimeLeft() === null;
  // Goes up when a race is started or stopped, so one that was stopped can't carry on.
  const attempt = useRef(0);
  const ready = useRef<HTMLImageElement[]>([]);

  useEffect(() => {
    const running = attempt;
    let gone = false;
    load().then((answer) => !gone && setStanding(answer && { me: null, first: null, ...answer }));
    return () => {
      gone = true;
      running.current++;
    };
  }, []);
  /** Reads it all again. When no answer comes, or half of one, what the page knew stays. */
  const refresh = async () => {
    const answer = await load();
    if (answer) setStanding((s) => ({ me: null, first: null, ...s, ...answer }));
  };
  // The answer to the letters says all that changed, so nothing has to be asked again. Someone else who
  // races here can be number 1, and that answer doesn't know them.
  const signed = ({ me, first, board }: Seen) => setStanding((s) => ({ ...s, ...board, me, first: first ?? s?.first ?? null }));

  const stop = (error?: string) => {
    attempt.current++;
    setPhase({ at: 'ready', error });
    window.scrollTo(0, 0);
  };

  const start = async () => {
    const mine = ++attempt.current;
    const stopped = () => mine !== attempt.current;
    window.scrollTo(0, 0);
    setPhase({ at: 'loading' });
    const dealt = await ask<Dealt>({ do: 'deal', player: player() });
    if (stopped()) return;
    if (!dealt.ok) return stop(ERRORS[dealt.error]);
    try {
      ready.current = await Promise.all(dealt.birds.map(fetchPainting));
    } catch {
      if (!stopped()) stop('The paintings didn’t load. Check your connection.');
      return;
    }
    if (stopped()) return;
    const go = await ask<Started>({ do: 'go', pass: dealt.pass });
    if (stopped()) return;
    if (!go.ok) return stop(ERRORS[go.error]);
    const from = performance.now() + COUNT_IN_MS;
    for (let left = COUNT_IN_MS / 1000; left > 0; left--) {
      setPhase({ at: 'count', left });
      await wait(from - (left - 1) * 1000 - performance.now());
      if (stopped()) return;
    }
    const { birds, pass } = dealt;
    setPhase({ at: 'race', run: { birds, pass, player: dealt.player, from, taps: [] } });
  };

  const onTap = async (run: Running, tap: Tap) => {
    const i = run.taps.filter((t, k) => named(run.birds[k], t)).length;
    const taps = [...run.taps];
    taps[i] = [...(taps[i] ?? []), tap];
    if (!(i === run.birds.length - 1 && named(run.birds[i], taps[i]))) {
      setPhase({ at: 'race', run: { ...run, taps } });
      return;
    }
    await finish(run, taps);
  };

  const finish = async (run: Running, taps: Taps[]) => {
    const mine = attempt.current;
    setPhase({ at: 'checking' });
    window.scrollTo(0, 0);
    const body = { do: 'finish', pass: run.pass, player: run.player, taps };
    let answer = await ask<Finished>(body);
    if (!answer.ok && answer.error === 'busy') answer = await ask<Finished>(body); // once more, for a dropped connection
    if (mine !== attempt.current) return;
    if (!answer.ok && answer.error !== 'busy') return stop(ERRORS[answer.error]);
    if (answer.ok) {
      const { me, board } = answer;
      setPlayer(run.player);
      setStanding((s) => ({ first: null, ...s, ...board, me }));
      refresh();
    }
    const ms = answer.ok ? answer.ms : Math.round(taps.at(-1)!.at(-1)!.at) + wrongIn(taps) * WRONG_MS;
    setPhase({ at: 'over', over: { run, taps, ms, answer: answer.ok ? answer : null } });
  };

  if (phase.at === 'race') {
    const { run } = phase;
    return <Track run={run} onTap={(tap) => onTap(run, tap)} onStop={() => stop()} />;
  }
  if (phase.at === 'loading' || phase.at === 'count' || phase.at === 'checking') {
    return (
      <div className={game.game}>
        <div className={styles.bar} />
        <div className={`${game.picture} ${styles.wait}`} role="status">
          {phase.at === 'loading' && 'Loading 10 paintings'}
          {phase.at === 'checking' && 'Checking your time'}
          {phase.at === 'count' && (
            <b key={phase.left} className={styles.three}>
              {phase.left}
            </b>
          )}
        </div>
        {phase.at !== 'checking' && (
          <p className={styles.stop}>
            <button type="button" className={game.quiet} onClick={() => stop()}>
              Stop
            </button>
          </p>
        )}
      </div>
    );
  }
  return (
    <div className={styles.page}>
      {phase.at === 'over' ? (
        <Result
          over={phase.over}
          at={standing}
          onAgain={start}
          onSigned={signed}
          onSend={() => finish(phase.over.run, phase.over.taps)}
        />
      ) : (
        <div className={styles.over}>
          <h1>Name 10 birds, fast</h1>
          <p>
            You see a close-up and tap the bird’s name, out of nine. Do that ten times. A wrong name adds {WRONG_MS / 1000} seconds. Race
            as many times as you like.
          </p>
          {phase.error && (
            <p className={styles.error} role="alert">
              {phase.error}
            </p>
          )}
          <button type="button" data-count="Start a race" className={game.next} onClick={start}>
            Start
          </button>
          <Link href="/guess" className={styles.practice}>
            Practice on all {BIRDS.length} birds
          </Link>
        </div>
      )}
      {/* A time from an earlier visit that never got its letters. */}
      {phase.at === 'ready' && standing?.me && !standing.me.letters && (
        <div className={styles.unsigned}>
          <p>Your best is {timeInWords(standing.me.ms)}.</p>
          <Sign onSigned={signed} />
        </div>
      )}
      {standing?.me?.letters && (
        <Who
          key={standing.me.letters}
          letters={standing.me.letters}
          onSigned={signed}
          onNew={() => {
            setPlayer('');
            setStanding((s) => s && { ...s, me: null });
            stop();
          }}
        />
      )}
      <div className={styles.standing}>
        <RaceBoard at={standing} rows={TOP} />
      </div>
      {phase.at === 'over' && <Review birds={phase.over.run.birds} taps={phase.over.taps} />}
      {!over && <Rules />}
    </div>
  );
}

/** The contest's rules, while it runs. */
function Rules() {
  return (
    <details className={styles.rules}>
      <summary>Contest rules</summary>
      <ul>
        <li>It’s free. You don’t have to buy anything or make an account.</li>
        <li>The race ends at midnight Pacific time as January 1, 2027 begins. A race started before then counts.</li>
        <li>
          The fastest time wins. Every wrong name adds {WRONG_MS / 1000} seconds. If two times are the same, the one set first wins.
        </li>
        <li>
          A person has to make every tap by hand. Before we send the shirt, we check the winning race and ask number 1 for a video of
          them racing close to that time. Times made by a program come off the leaderboard.
        </li>
        <li>
          There is one prize: a shirt of your choice, in your size, from <Link href="/merch">birdleague.app/merch</Link>. We pay to
          print it and ship it.
        </li>
        <li>
          To get the shirt you have to be 18 or older and live in the United States. If you’re younger, a parent or guardian can claim
          it for you.
        </li>
        <li>
          Number 1 sees a code on this page, in the browser they raced in. Email it to{' '}
          <a href={`mailto:${CONTACT}`}>{CONTACT}</a> by {CLAIM_BY}. If we don’t hear from number 1 by then, the shirt goes to the next
          fastest person.
        </li>
        <li>
          We keep your three letters, your code, and your best time with its taps and when you set it. We ask for your name and address
          only if you win.
        </li>
        <li>Void where prohibited by law. Bird League runs the race.</li>
      </ul>
    </details>
  );
}

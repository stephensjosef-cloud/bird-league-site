'use client';

import { Fragment, useEffect, useRef, useState, type Ref } from 'react';
import { BIRDS, OTHERS, type Box } from '@/lib/guess-birds';
import {
  choices,
  lookBox,
  painting,
  POINTS,
  progress,
  result,
  score,
  shareText,
  type History,
  type Looks,
} from '@/lib/guess';
import styles from './GuessTheBird.module.css';

// The guessing game on birdleague.app/guess. The rules are in lib/guess.ts.
//
// Bird after bird, for as long as anyone likes: there is no daily limit, on
// purpose (Josef, 2026-12-23). It runs entirely in the browser: no account, and
// nothing is sent anywhere. Plays stay on this device, so it picks up where it
// left off and a reload can't undo a guess.

const STORE = 'bl-daily-bird';
/** A second tap this soon is a double tap, not another guess. */
const DOUBLE_TAP_MS = 500;

function readHistory(): History {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORE) ?? '{}');
    return saved && typeof saved === 'object' ? (saved as History) : {};
  } catch {
    return {}; // storage is off or unreadable; the game still plays
  }
}

function writeHistory(history: History) {
  try {
    localStorage.setItem(STORE, JSON.stringify(history));
  } catch {
    // storage is off; the score lasts until the page closes
  }
}

type Load = 'loading' | 'ready' | 'failed';

/** The painting, zoomed to `box`. The stylesheet glides it there from wherever it was. */
function Picture(props: {
  ref: Ref<HTMLDivElement>;
  src: string;
  box: Box;
  closeUp: Box;
  whole: boolean;
  label: string;
  state: Load;
  onLoad: (state: Load) => void;
}) {
  const { ref, src, box, closeUp, whole, label, state, onLoad } = props;
  const img = useRef<HTMLImageElement>(null);

  // decode() settles once the painting can be drawn, so it never appears half loaded.
  useEffect(() => {
    let gone = false;
    img.current?.decode().then(
      () => !gone && onLoad('ready'),
      () => !gone && onLoad('failed'),
    );
    return () => {
      gone = true;
    };
  }, [src, onLoad]);

  const place = `scale(${1 / box.w}) translate(${-box.x * 100}%, ${-box.y * 100}%)`;
  return (
    <div
      ref={ref}
      tabIndex={-1}
      className={whole ? `${styles.picture} ${styles.whole}` : styles.picture}
      role="img"
      aria-label={label}
    >
      {/* The files in public/guess are already the size this shows. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={img} src={src} alt="" draggable={false} data-state={state} style={{ transform: place }} />
      {whole && state === 'ready' && (
        <span
          className={styles.first}
          style={{ left: `${closeUp.x * 100}%`, top: `${closeUp.y * 100}%`, width: `${closeUp.w * 100}%` }}
        />
      )}
    </div>
  );
}

/** The paintings of every bird named on this device. */
function Collection({ named }: { named: number[] }) {
  if (named.length === 0) return null;
  return (
    <section className={styles.found}>
      <h3>
        Birds you’ve named: {named.length} of {BIRDS.length}
      </h3>
      <ul>
        {named.map((n) => (
          <li key={n}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={painting(n, true)} alt={BIRDS[n - 1].name} width={180} height={180} loading="lazy" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Game(props: {
  n: number;
  history: History;
  picture: Ref<HTMLDivElement>;
  /** Runs `act`, unless the tap at time `at` is the second half of a double tap. */
  tap: (at: number, act: () => void) => void;
  onLooks: (looks: Looks) => void;
  onNext: () => void;
  onStartOver: () => void;
}) {
  const { n, history, picture, tap, onLooks, onNext, onStartOver } = props;
  const bird = BIRDS[n - 1];
  const looks = history[n] ?? [];
  const { won, done, points } = result(looks, bird.id);
  const look = done ? POINTS.length - 1 : looks.length;
  const last = looks[looks.length - 1];
  const missed = [...BIRDS, ...OTHERS].find((b) => b.id === last)?.name;
  const { finished, named, points: total, upTo } = progress(history);
  const all = finished === BIRDS.length;

  const [sent, setSent] = useState<'copied' | 'by-hand' | null>(null);
  const [load, setLoad] = useState<Load>('loading');
  const [sure, setSure] = useState(false);
  const answer = useRef<HTMLHeadingElement>(null);

  // Fetch the next painting while this answer is being read.
  useEffect(() => {
    if (done && !all) new Image().src = painting(upTo);
  }, [done, all, upTo]);

  const take = (guess: string) => {
    const next = [...looks, guess];
    onLooks(next);
    // The names are about to go, so move focus to what replaced them.
    if (result(next, bird.id).done) requestAnimationFrame(() => answer.current?.focus({ preventScroll: true }));
  };

  const text = shareText(history);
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

  return (
    <div className={styles.game}>
      <Picture
        ref={picture}
        src={painting(n)}
        box={lookBox(bird.closeUp, look)}
        closeUp={bird.closeUp}
        whole={done}
        label={done ? bird.name : `Look ${look + 1} of ${POINTS.length}. It starts on ${bird.seen}.`}
        state={load}
        onLoad={setLoad}
      />
      {load === 'failed' && (
        <p className={styles.failed} role="alert">
          The painting didn’t load. Check your connection.{' '}
          <button type="button" onClick={() => location.reload()}>
            Try again
          </button>
        </p>
      )}

      <ol className={styles.points} aria-label="Points for each look">
        {POINTS.map((p, i) => {
          const used = i < looks.length - (won ? 1 : 0);
          const now = won ? i === looks.length - 1 : !done && i === looks.length;
          return (
            <li key={p} className={used ? styles.used : now ? styles.now : undefined} aria-current={now || undefined}>
              {p}
            </li>
          );
        })}
      </ol>

      {done ? (
        <div className={styles.answer}>
          <h2 ref={answer} tabIndex={-1}>
            {bird.name}
          </h2>
          <p className={styles.score}>
            {won ? `${points} points, on look ${looks.length} of ${POINTS.length}` : 'You missed it. 0 points'}
          </p>
          <p>The box shows your first look: {bird.mark}</p>
          {all ? (
            <p className={styles.all}>That’s all {BIRDS.length} birds.</p>
          ) : (
            <button type="button" className={styles.next} onClick={(e) => tap(e.timeStamp, onNext)}>
              Next bird
            </button>
          )}
          <p className={styles.total}>{score(history)}</p>
          <button type="button" data-count="Share a guess score" className={styles.quiet} onClick={(e) => tap(e.timeStamp, send)}>
            Send your score to a friend
          </button>
          <p role="status">
            {sent === 'copied' && 'Copied. Paste it in a text.'}
            {sent === 'by-hand' && 'Copy this into a text:'}
          </p>
          {sent === 'by-hand' && <p className={styles.byHand}>{text}</p>}
          {all && (
            <button
              type="button"
              className={styles.quiet}
              onClick={(e) => tap(e.timeStamp, () => (sure ? onStartOver() : setSure(true)))}
            >
              {sure ? 'Clear my score and start over' : 'Start over'}
            </button>
          )}
          <Collection named={named} />
          <p className={styles.credit}>Painted by John James Audubon for The Birds of America.</p>
        </div>
      ) : (
        <>
          <p className={styles.say} role="status">
            {load === 'loading' && 'Loading the painting.'}
            {load === 'ready' &&
              (looks.length === 0
                ? n === 1
                  ? `Tap its name for ${POINTS[0]} points.`
                  : `Bird ${n} of ${BIRDS.length}. ${total} points so far.`
                : `Not ${/^[AEIOU]/.test(missed ?? '') ? 'an' : 'a'} ${missed}. Worth ${POINTS[look]} now.`)}
          </p>
          <div className={styles.names}>
            {choices(n).map((b) => (
              <button
                key={b.id}
                type="button"
                data-count="Guess a bird"
                disabled={load !== 'ready'}
                aria-disabled={looks.includes(b.id) || undefined}
                onClick={(e) => looks.includes(b.id) || tap(e.timeStamp, () => take(b.id))}
              >
                {/* Keeps "Black-necked" on one line. */}
                {b.name.split(' ').map((word, i) => (
                  <Fragment key={i}>
                    {i > 0 && ' '}
                    <span>{word}</span>
                  </Fragment>
                ))}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function GuessTheBird() {
  // Null until the browser has said which birds were played here.
  const [state, setState] = useState<{ n: number; history: History } | null>(null);
  const picture = useRef<HTMLDivElement>(null);
  const lastTap = useRef(-DOUBLE_TAP_MS);

  useEffect(() => {
    const start = () => {
      const history = readHistory();
      setState({ n: progress(history).upTo, history });
    };
    // Take in guesses made in another tab, so a bird can't be played twice.
    const sync = () => setState((s) => s && { ...s, history: readHistory() });
    start();
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  if (!state) return <div className={styles.game}><div className={styles.picture} /></div>;

  // Each tap puts new buttons under the same finger, so the second half of a
  // double tap must not press one of those.
  const tap = (at: number, act: () => void) => {
    if (at - lastTap.current < DOUBLE_TAP_MS) return;
    lastTap.current = at;
    act();
  };

  const { n, history } = state;
  const show = (to: History) => {
    setState({ n: progress(to).upTo, history: to });
    window.scrollTo(0, 0);
    // The button just pressed is gone, so move focus to the new painting.
    requestAnimationFrame(() => picture.current?.focus({ preventScroll: true }));
  };
  const save = (looks: Looks) => {
    const to = { ...history, [n]: looks };
    writeHistory(to);
    setState({ n, history: to });
  };
  const startOver = () => {
    writeHistory({});
    show({});
  };
  return (
    <Game
      key={n}
      n={n}
      history={history}
      picture={picture}
      tap={tap}
      onLooks={save}
      onNext={() => show(history)}
      onStartOver={startOver}
    />
  );
}

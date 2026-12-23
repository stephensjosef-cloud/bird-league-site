'use client';

import { useEffect, useRef, useState } from 'react';
import { BIRDS, type Box } from '@/lib/daily-birds';
import {
  choices,
  found,
  lookBox,
  painting,
  POINTS,
  puzzle,
  puzzleNumber,
  result,
  shareText,
  streak,
  type History,
  type Looks,
} from '@/lib/daily';
import styles from './DailyBird.module.css';

// The daily bird puzzle on birdleague.app/daily. The rules are in lib/daily.ts.
//
// It runs entirely in the browser: no account, and nothing is sent anywhere.
// Past days stay on this device, so a reload can't undo a guess.

const STORE = 'bl-daily-bird';
/** A second tap this soon is a double tap, not another guess. */
const DOUBLE_TAP_MS = 500;

function readHistory(): History {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORE) ?? '{}');
    return saved && typeof saved === 'object' ? (saved as History) : {};
  } catch {
    return {}; // storage is off or unreadable; today still plays
  }
}

function writeHistory(history: History) {
  try {
    localStorage.setItem(STORE, JSON.stringify(history));
  } catch {
    // storage is off; the score lasts until the page closes
  }
}

/** The painting, zoomed to `box`. The stylesheet glides it there from wherever it was. */
type Load = 'loading' | 'ready' | 'failed';

function Picture(props: {
  src: string;
  box: Box;
  closeUp: Box;
  whole: boolean;
  label: string;
  state: Load;
  onLoad: (state: Load) => void;
}) {
  const { src, box, closeUp, whole, label, state, onLoad } = props;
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
    <div className={whole ? `${styles.picture} ${styles.whole}` : styles.picture} role="img" aria-label={label}>
      {/* The files in public/daily are already the size this shows. */}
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
function Collection({ history }: { history: History }) {
  const days = found(history);
  if (days.length === 0) return null;
  return (
    <section className={styles.found}>
      <h3>
        Birds you’ve named: {days.length} of {BIRDS.length}
      </h3>
      <ul>
        {days.map((d) => (
          <li key={d}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={painting(d, true)} alt={puzzle(d).name} width={180} height={180} loading="lazy" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Game({ n, history, onLooks }: { n: number; history: History; onLooks: (looks: Looks) => void }) {
  const bird = puzzle(n);
  const looks = history[n] ?? [];
  const { won, done, points } = result(looks, bird.id);
  const look = done ? POINTS.length - 1 : looks.length;
  const last = looks[looks.length - 1];
  const missed = BIRDS.find((b) => b.id === last)?.name;
  const days = streak(history, n);

  const [sent, setSent] = useState<'copied' | 'by-hand' | null>(null);
  const [load, setLoad] = useState<Load>('loading');
  const answer = useRef<HTMLHeadingElement>(null);

  const lastTap = useRef(-DOUBLE_TAP_MS);
  const take = (guess: string, at: number) => {
    if (looks.includes(guess) || at - lastTap.current < DOUBLE_TAP_MS) return;
    lastTap.current = at;
    const next = [...looks, guess];
    onLooks(next);
    // The buttons are about to go, so move focus to what replaced them.
    if (result(next, bird.id).done) requestAnimationFrame(() => answer.current?.focus({ preventScroll: true }));
  };

  const text = shareText(n, looks, points);
  const send = async (at: number) => {
    // The second half of a double tap on the right name can land on this button.
    if (at - lastTap.current < DOUBLE_TAP_MS) return;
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
            {won ? `${points} points, on look ${looks.length} of ${POINTS.length}` : 'You missed it. 0 points today'}
          </p>
          <p>The box shows your first look: {bird.mark}</p>
          {days > 1 && <p>You’ve played {days} days in a row.</p>}
          <button type="button" className={styles.send} onClick={(e) => send(e.timeStamp)}>
            Send your score to a friend
          </button>
          <p role="status">
            {sent === 'copied' && 'Copied. Paste it in a text.'}
            {sent === 'by-hand' && 'Copy this into a text:'}
          </p>
          {sent === 'by-hand' && <p className={styles.byHand}>{text}</p>}
          <p className={styles.next}>There’s a new bird tomorrow.</p>
          <Collection history={history} />
          <p className={styles.credit}>Painted by John James Audubon for The Birds of America.</p>
        </div>
      ) : (
        <>
          <p className={styles.say} role="status">
            {load === 'loading' && 'Loading the painting.'}
            {load === 'ready' &&
              (looks.length === 0
                ? 'Tap its name. Each miss is worth less.'
                : `Not ${/^[AEIOU]/.test(missed ?? '') ? 'an' : 'a'} ${missed}. Worth ${POINTS[look]} now.`)}
          </p>
          <div className={styles.names}>
            {choices(n).map((b) => (
              <button
                key={b.id}
                type="button"
                disabled={load !== 'ready'}
                aria-disabled={looks.includes(b.id) || undefined}
                onClick={(e) => take(b.id, e.timeStamp)}
              >
                {b.name}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** `day` picks a puzzle by number, for trying them out. The site leaves it off and gets today's. */
export default function DailyBird({ day }: { day?: number }) {
  // Null until the browser has said what day it is here.
  const [state, setState] = useState<{ n: number; history: History } | null>(null);

  useEffect(() => {
    let midnight = 0;
    const load = () => {
      const n = day ?? puzzleNumber(new Date());
      // A tab left open overnight moves on to the new bird. On the same day it takes in
      // guesses made in another tab, but never drops its own if storage is off.
      setState((s) => {
        const saved = readHistory();
        const behind = s?.n === n && (saved[n]?.length ?? 0) < (s.history[n]?.length ?? 0);
        return behind ? s : { n, history: saved };
      });
      const now = new Date();
      const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      window.clearTimeout(midnight);
      midnight = window.setTimeout(load, tomorrow.getTime() - now.getTime() + 1000);
    };
    load();
    document.addEventListener('visibilitychange', load);
    window.addEventListener('focus', load);
    window.addEventListener('storage', load);
    return () => {
      window.clearTimeout(midnight);
      window.removeEventListener('focus', load);
      document.removeEventListener('visibilitychange', load);
      window.removeEventListener('storage', load);
    };
  }, [day]);

  if (!state) return <div className={styles.game}><div className={styles.picture} /></div>;

  const save = (looks: Looks) => {
    const history = { ...state.history, [state.n]: looks };
    writeHistory(history);
    setState({ ...state, history });
  };
  return <Game key={state.n} n={state.n} history={state.history} onLooks={save} />;
}

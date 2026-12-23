'use client';

import { useEffect, useRef, useState } from 'react';
import { ART_BOX, BIRDS } from '@/lib/daily-birds';
import {
  lookBox,
  POINTS,
  puzzle,
  puzzleNumber,
  result,
  shareText,
  SKIP,
  streak,
  type Box,
  type History,
  type Looks,
} from '@/lib/daily';
import styles from './DailyBird.module.css';

// The daily bird puzzle on birdleague.app/daily. The rules are in lib/daily.ts.
//
// It runs entirely in the browser: no account, and nothing is sent anywhere.
// Past days stay on this device, so a reload can't undo a guess.

const STORE = 'bl-daily';
const ZOOM_MS = 600;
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

const viewBox = (b: Box) => `${b.x} ${b.y} ${b.w} ${b.h}`;

/** The drawing, zoomed to `box`. It glides there from wherever it was. */
function Picture({ art, box, label }: { art: string; box: Box; label: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const shown = useRef(box);
  const { x, y, w, h } = box;

  useEffect(() => {
    const from = shown.current;
    const to = { x, y, w, h };
    const still = from.w === w || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let start = 0;
    const step = (now: number) => {
      start ||= now;
      const p = still ? 1 : Math.min((now - start) / ZOOM_MS, 1);
      const e = 1 - (1 - p) ** 3;
      const mix = (a: number, b: number) => a + (b - a) * e;
      shown.current = { x: mix(from.x, to.x), y: mix(from.y, to.y), w: mix(from.w, to.w), h: mix(from.h, to.h) };
      svg.current?.setAttribute('viewBox', viewBox(shown.current));
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [x, y, w, h]);

  // The viewBox below is only the first one; the effect moves it from there.
  const [first] = useState(() => viewBox(box));
  return (
    <svg
      ref={svg}
      className={styles.picture}
      viewBox={first}
      role="img"
      aria-label={label}
      dangerouslySetInnerHTML={{ __html: art }}
    />
  );
}

function Game({ n, history, onLooks }: { n: number; history: History; onLooks: (looks: Looks) => void }) {
  const { bird, closeUp } = puzzle(n);
  const looks = history[n] ?? [];
  const { won, done, points } = result(looks, bird.id);
  const look = done ? POINTS.length - 1 : looks.length;
  const last = looks[looks.length - 1];
  const missed = BIRDS.find((b) => b.id === last)?.name;
  const days = streak(history, n);

  const [sent, setSent] = useState<'copied' | 'by-hand' | null>(null);
  const answer = useRef<HTMLHeadingElement>(null);

  const lastTap = useRef(-DOUBLE_TAP_MS);
  const take = (guess: string, at: number) => {
    if (at - lastTap.current < DOUBLE_TAP_MS) return;
    lastTap.current = at;
    const next = [...looks, guess];
    onLooks(next);
    // The buttons are about to go, so move focus to what replaced them.
    if (result(next, bird.id).done) requestAnimationFrame(() => answer.current?.focus({ preventScroll: true }));
  };

  const text = shareText(n, looks, points);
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
        art={bird.art}
        box={lookBox(closeUp, look)}
        label={done ? bird.name : `Look ${look + 1} of ${POINTS.length}. It starts on ${closeUp.seen}.`}
      />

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
          <p>The first look was {closeUp.mark}</p>
          {days > 1 && <p>You’ve played {days} days in a row.</p>}
          <button type="button" className={styles.send} onClick={send}>
            Send your score to a friend
          </button>
          <p role="status">{sent === 'copied' && 'Copied. Paste it in a text.'}</p>
          {sent === 'by-hand' && <p className={styles.byHand}>{text}</p>}
          <p className={styles.next}>There’s a new bird tomorrow.</p>
        </div>
      ) : (
        <>
          <p className={styles.say} role="status">
            {looks.length === 0
              ? 'Tap its name. Each miss is worth less.'
              : last === SKIP
                ? `Worth ${POINTS[look]} now.`
                : `Not ${/^[AEIOU]/.test(missed ?? '') ? 'an' : 'a'} ${missed}. Worth ${POINTS[look]} now.`}
          </p>
          <div className={styles.names}>
            {BIRDS.map((b) => (
              <button key={b.id} type="button" disabled={looks.includes(b.id)} onClick={(e) => take(b.id, e.timeStamp)}>
                {b.name}
              </button>
            ))}
          </div>
          {look < POINTS.length - 1 && (
            <button type="button" className={styles.zoom} onClick={(e) => take(SKIP, e.timeStamp)}>
              Zoom out without guessing
            </button>
          )}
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
    const load = () => {
      const n = day ?? puzzleNumber(new Date());
      // A tab left open overnight moves on to the new bird; the same day is left alone.
      setState((s) => (s?.n === n ? s : { n, history: readHistory() }));
    };
    load();
    document.addEventListener('visibilitychange', load);
    return () => document.removeEventListener('visibilitychange', load);
  }, [day]);

  if (!state) return <div className={styles.game} style={{ aspectRatio: ART_BOX.w / ART_BOX.h }} />;

  const save = (looks: Looks) => {
    const history = { ...state.history, [state.n]: looks };
    writeHistory(history);
    setState({ ...state, history });
  };
  return <Game key={state.n} n={state.n} history={state.history} onLooks={save} />;
}

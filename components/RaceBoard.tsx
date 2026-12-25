'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CLAIM_BY, CLAIM_ENDS_AT, CONTACT, time, timeLeft, timeInWords, type First, type Row } from '@/lib/race';
import { load, type Standing } from '@/lib/race-client';
import styles from './RaceBoard.module.css';

// The race's leaderboard, its countdown and what number 1 wins. Whole on
// birdleague.app/race, and with only the top three under the game on /guess.

/** The browser's clock, every second. Null until it is read. */
function useNow(): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const every = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(every);
    };
  }, []);
  return now;
}

/** What is left before midnight in California as January 1 begins: undefined before the clock is read, null once it is over. */
export function useTimeLeft() {
  const now = useNow();
  return now === null ? undefined : timeLeft(now);
}

function Countdown({ left }: { left: NonNullable<ReturnType<typeof timeLeft>> | undefined }) {
  const parts: [string, number | undefined][] = [
    ['days', left?.days],
    ['hours', left?.hours],
    ['min', left?.minutes],
    ['sec', left?.seconds],
  ];
  const aloud = left && `${left.days} ${left.days === 1 ? 'day' : 'days'} and ${left.hours} ${left.hours === 1 ? 'hour' : 'hours'} left`;
  return (
    <div className={styles.countdown} role="timer" aria-label={aloud}>
      {parts.map(([unit, n]) => (
        <span key={unit} aria-hidden>
          <b>{n === undefined ? '–' : String(n).padStart(unit === 'days' ? 1 : 2, '0')}</b>
          {unit === 'days' && n === 1 ? 'day' : unit}
        </span>
      ))}
    </div>
  );
}

function Line({ row, you }: { row: Row; you: boolean }) {
  return (
    <li className={you ? styles.you : undefined}>
      <span className={styles.rank}>{row.rank}</span>
      <span className={styles.letters}>{row.letters}</span>
      {you && <span className={styles.tag}>You</span>}
      <span className={styles.time}>{time(row.ms)}</span>
    </li>
  );
}

/** For whoever is number 1, on the phone or computer they raced on: how to claim the shirt. */
function Claim({ first, you, over }: { first: First; you: boolean; over: boolean }) {
  const now = useNow();
  const by = now !== null && now > CLAIM_ENDS_AT ? '' : ` by ${CLAIM_BY}`;
  return (
    <div className={styles.claim}>
      <p>
        <b>
          {you ? 'You' : first.letters}
          {over ? ' won the shirt.' : you ? '’re number 1.' : ' is number 1.'}
        </b>{' '}
        {over ? `Email the code below to ${CONTACT}${by}.` : `If that holds until the race ends, email the code below to ${CONTACT}${by}.`}
      </p>
      <details>
        <summary>Show the code</summary>
        <p className={styles.code}>{first.code}</p>
        <p>Write it down and keep it private. Only this browser can show it, and whoever has it can claim the shirt.</p>
      </details>
    </div>
  );
}

/** `at` is undefined while it loads, and null when the leaderboard doesn't answer. */
export function RaceBoard({ at, rows }: { at: Standing | null | undefined; rows: number }) {
  const left = useTimeLeft();
  const over = left === null;
  const me = at?.me?.letters ? at.me : null;
  const top = at?.top.slice(0, rows) ?? [];
  const isMe = (r: Row) => me !== null && r.rank === me.rank && r.ms === me.ms && r.letters === me.letters;
  const claim = at?.first && <Claim first={at.first} you={me?.letters === at.first.letters} over={over} />;
  return (
    <section className={styles.board}>
      {over ? (
        at?.winner && (
          <p className={styles.prize}>
            {at.winner === 'soon' ? (
              'The launch race is over. The winner goes up here once the last times are in.'
            ) : (
              <>
                <b>{at.winner.letters}</b> won the launch race in {timeInWords(at.winner.ms)}.
              </>
            )}
          </p>
        )
      ) : (
        <>
          <h2>Race ends in</h2>
          <Countdown left={left} />
          <p className={styles.prize}>
            That’s midnight Pacific as January 1 begins, the day the Bird League app opens. Number 1 wins{' '}
            <Link href="/merch">any of our bird shirts</Link>. For the shirt you have to be 18 or older and live in the US.
          </p>
        </>
      )}
      {over && claim}
      <h2>Fastest 10 birds</h2>
      {at === null ? (
        <p className={styles.none}>The leaderboard isn’t answering right now.</p>
      ) : at && top.length === 0 && !at.me ? (
        <p className={styles.none}>No times yet.</p>
      ) : (
        <ol className={styles.list} aria-busy={!at}>
          {top.map((row) => (
            <Line key={row.rank} row={row} you={isMe(row)} />
          ))}
          {me && !top.some(isMe) && <Line row={{ rank: me.rank, letters: me.letters!, ms: me.ms }} you />}
          {/* The first time ever waits for its letters: it is up here already, for the person who raced it. */}
          {at?.me && !me && top.length === 0 && <Line row={{ rank: at.me.rank, letters: '···', ms: at.me.ms }} you />}
        </ol>
      )}
      {!over && claim}
    </section>
  );
}

/** The race's place on /guess. */
export function RaceCorner() {
  const [at, setAt] = useState<Standing | null>();
  useEffect(() => {
    let gone = false;
    load().then((answer) => !gone && setAt(answer && { me: null, first: null, ...answer }));
    return () => {
      gone = true;
    };
  }, []);
  return (
    <div className={styles.corner}>
      <RaceBoard at={at} rows={3} />
      <Link href="/race" className={styles.enter}>
        Race 10 birds
      </Link>
    </div>
  );
}

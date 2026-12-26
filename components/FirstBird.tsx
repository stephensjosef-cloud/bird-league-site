'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import FirstBirdMap from '@/components/FirstBirdMap';
import SiteFrame from '@/components/SiteFrame';
import {
  fullName,
  isCanadian,
  isKnownPlace,
  localPlaces,
  PROVINCES,
  regionName,
  regionOf,
  shortName,
  STATES,
} from '@/lib/first-bird/places';
import {
  ELSEWHERE,
  phaseAt,
  UNNAMED,
  YEAR,
  type AddAnswer,
  type AddError,
  type Board,
  type BoardAnswer,
  type Counted,
  type Phase,
  type PlaceBoard,
  type UndoAnswer,
} from '@/lib/first-bird/rules';
import { pointsFor, searchBirds } from '@/lib/first-bird/search';
import { ANDROID_SOON, appStoreUrl, LAUNCH_NOTICE, PLAY_LABEL, PLAY_URL, PREORDER_LABEL, readInstallEnv, type InstallEnv } from '@/lib/install';
import styles from './FirstBird.module.css';

// birdleague.app/firstbird (FIRST-BIRD-WEB-1): anyone adds the first bird they
// saw or heard in 2027, with no app and no account, and its county lights up.
//
// The page goes by the visitor's own calendar (lib/first-bird/rules.ts): before
// January 1 the map is dark, January 1 to 7 it takes birds, then it stays up as
// it ended. Nothing has to be switched by hand. The count is
// cloudflare/first-bird.ts.

const API = '/api/first-bird';
const SAVED = `first-bird-${YEAR}`;
const EMPTY: Board = { total: 0, kinds: 0, birds: [], lights: [] };
const REFRESH_MS = 60_000;
const REFRESHES = 4;
const STAY_LOCAL_MS = 1800;
const UNDO_MS = 9.5 * 60_000; // just inside the ten minutes cloudflare/first-bird.ts allows

const ERRORS: Record<AddError, string> = {
  bad: 'That didn’t go through. Reload the page and try again.',
  not_open: 'The map opens when January 1 reaches North America.',
  closed: 'The map closed on January 7.',
  paused: 'The map isn’t taking new birds right now.',
  too_many: 'A lot of birds have come from your connection this hour. Try again in an hour.',
  full: 'The map has all the birds it can take today. Come back tomorrow.',
  too_late: 'It’s too late to take that one back.',
  busy: 'That didn’t go through. Wait a minute and tap again.',
};

const count = (n: number, one: string, many: string) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;
const listed = (birds: Counted[]) => birds.map(([name, n]) => `${name} ${n.toLocaleString('en-US')}`).join(', ');

/** `other` is a bird added for someone else on the same phone. */
type Mine = { bird: string; place: string; other?: boolean };

function readMine(): Mine | null {
  try {
    const mine = JSON.parse(window.localStorage.getItem(SAVED) ?? 'null') as Mine | null;
    return mine && typeof mine.bird === 'string' && typeof mine.place === 'string' ? mine : null;
  } catch {
    return null;
  }
}

function keepMine(mine: Mine | null): void {
  try {
    if (mine) window.localStorage.setItem(SAVED, JSON.stringify(mine));
    else window.localStorage.removeItem(SAVED);
  } catch {
    // Private browsing: the page just won't remember it next time.
  }
}

function daysUntilOpen(now: Date): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((new Date(YEAR, 0, 1).getTime() - today.getTime()) / 86_400_000);
}

/** Type a few letters, pick a bird. */
function BirdBox({ bird, label, onBird }: { bird: string | null; label: string; onBird: (bird: string | null) => void }) {
  const [typed, setTyped] = useState('');
  const [active, setActive] = useState(0);
  const box = useRef<HTMLInputElement>(null);
  const change = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const found = useMemo(() => searchBirds(typed), [typed]);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (bird ? change.current : box.current)?.focus();
  }, [bird]);

  const pick = (name: string | null) => {
    moveFocus.current = true;
    setTyped('');
    setActive(0);
    onBird(name);
  };

  const onKey = (event: KeyboardEvent) => {
    if (!found.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((i) => (i + (event.key === 'ArrowDown' ? 1 : found.length - 1)) % found.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      pick(found[active].name);
    }
  };

  if (bird) {
    return (
      <div className={styles.field}>
        <span className={styles.label}>{label}</span>
        <div className={styles.chosen}>
          <span>{bird === UNNAMED ? 'A bird I can’t name' : bird}</span>
          <button ref={change} type="button" className={styles.textButton} onClick={() => pick(null)}>
            Change
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor="fb-bird">
        {label}
      </label>
      <input
        ref={box}
        id="fb-bird"
        className={styles.input}
        type="text"
        role="combobox"
        aria-expanded={found.length > 0}
        aria-controls="fb-birds"
        aria-autocomplete="list"
        aria-activedescendant={found.length ? `fb-bird-${active}` : undefined}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        placeholder="Crow, robin, owl..."
        value={typed}
        onChange={(event) => {
          setTyped(event.target.value);
          setActive(0);
        }}
        onKeyDown={onKey}
      />
      <ul id="fb-birds" role="listbox" aria-label="Birds" className={styles.options}>
        {found.map((b, i) => (
          <li
            key={b.name}
            id={`fb-bird-${i}`}
            role="option"
            aria-selected={i === active}
            className={styles.option}
            onClick={() => pick(b.name)}
          >
            {b.name}
          </li>
        ))}
      </ul>
      {typed.trim().length > 1 && found.length === 0 && (
        <p className={styles.none}>We can’t find that one. Try one word, like owl, or tap “I don’t know its name.”</p>
      )}
      <button type="button" className={styles.textButton} onClick={() => pick(UNNAMED)}>
        I don’t know its name
      </button>
    </div>
  );
}

function PlaceBox({
  region,
  local,
  onRegion,
  onLocal,
}: {
  region: string;
  local: string;
  onRegion: (region: string) => void;
  onLocal: (local: string) => void;
}) {
  return (
    <>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="fb-region">
          State or province
        </label>
        <select id="fb-region" className={styles.input} value={region} onChange={(event) => onRegion(event.target.value)}>
          <option value="">Choose one</option>
          <optgroup label="United States">
            {STATES.map((r) => (
              <option key={r.code} value={r.code}>
                {r.name}
              </option>
            ))}
          </optgroup>
          <optgroup label="Canada">
            {PROVINCES.map((r) => (
              <option key={r.code} value={r.code}>
                {r.name}
              </option>
            ))}
          </optgroup>
          <optgroup label="Everywhere else">
            <option value={ELSEWHERE}>Somewhere else</option>
          </optgroup>
        </select>
      </div>
      {region && region !== ELSEWHERE && localPlaces(region).length > 1 && (
        <div className={styles.field}>
          <label className={styles.label} htmlFor="fb-local">
            {isCanadian(region) ? 'Nearest city' : region === 'LA' ? 'Parish' : region === 'AK' ? 'Borough or area' : 'County'}
          </label>
          <select id="fb-local" className={styles.input} value={local} onChange={(event) => onLocal(event.target.value)}>
            <option value="">Choose one</option>
            <option value={region}>I’m not sure</option>
            {localPlaces(region).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      )}
    </>
  );
}

/** Both stores, always (Josef, 2026-12-19). The same switches as the home page. */
function Stores({ env }: { env: InstallEnv }) {
  return (
    <div className={styles.stores}>
      <a className={styles.primary} href={appStoreUrl('firstbird')}>
        {env.appStoreLive ? 'Download on the App Store' : PREORDER_LABEL}
      </a>
      {!env.appStoreLive && <p>{LAUNCH_NOTICE}</p>}
      {env.playLive ? (
        <a className={styles.primary} href={PLAY_URL}>
          {PLAY_LABEL}
        </a>
      ) : (
        <p>{ANDROID_SOON}</p>
      )}
    </div>
  );
}

function AppCard({ bird, env }: { bird: string | null; env: InstallEnv }) {
  const points = bird ? pointsFor(bird) : null;
  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>
        {points
          ? `${bird}: ${points} points in Bird League`
          : bird === UNNAMED
            ? 'Name the next one by its song'
            : 'Fantasy birding. Real birds.'}
      </h2>
      <p className={styles.body}>
        {bird === UNNAMED
          ? 'ID Sound in the Bird League app listens and tells you which bird is singing. Then every bird you log scores points.'
          : 'It works like fantasy football, with birds as the players. Log the birds you see, and rarer birds score more.'}
      </p>
      {bird && <p className={styles.body}>Birds added to this map don’t score. Log yours in the app too.</p>}
      <Stores env={env} />
    </section>
  );
}

function Bars({ rows, onRow }: { rows: [key: string, name: string, n: number][]; onRow?: (key: string) => void }) {
  const most = rows[0]?.[2] ?? 1;
  return (
    <ol className={styles.bars}>
      {rows.map(([key, name, n]) => (
        <li key={key} style={{ '--share': `${Math.max(3, (n / most) * 100)}%` } as React.CSSProperties}>
          {onRow ? (
            <button type="button" onClick={() => onRow(key)}>
              {name}
            </button>
          ) : (
            <span>{name}</span>
          )}
          <span className={styles.barCount}>{n.toLocaleString('en-US')}</span>
        </li>
      ))}
    </ol>
  );
}

type Props = {
  /** For the preview and tests: the moment and the store switches to show. */
  now?: Date;
  env?: InstallEnv;
};

/** No two alike, and nothing about who made it. */
const randomWord = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => n.toString(16).padStart(2, '0')).join('');

export default function FirstBird({ now: fixedNow, env = readInstallEnv() }: Props) {
  const [now, setNow] = useState<Date | null>(null);
  const [practice, setPractice] = useState(false);
  const [board, setBoard] = useState<BoardAnswer>(EMPTY);
  const [boardFailed, setBoardFailed] = useState(false);
  const [bird, setBird] = useState<string | null>(null);
  const [region, setRegion] = useState('');
  const [local, setLocal] = useState('');
  const [view, setView] = useState<string | null>(null);
  const [mine, setMine] = useState<Mine | null>(null);
  const [adding, setAdding] = useState(true);
  const [here, setHere] = useState<PlaceBoard | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [pickedBoard, setPickedBoard] = useState<PlaceBoard | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [byHand, setByHand] = useState('');
  const [undo, setUndo] = useState<string | null>(null);
  const addedAt = useRef(0);
  // The bird being added and a random word that goes with it, the same one until the answer is in.
  const trying = useRef({ what: '', tap: '' });
  const backToWhole = useRef(0);
  const mapTop = useRef<HTMLDivElement>(null);
  const done = useRef<HTMLHeadingElement>(null);

  /** What the map shows. Whoever picks something else keeps it: the map no longer goes back by itself. */
  const show = useCallback((code: string | null) => {
    window.clearTimeout(backToWhole.current);
    setView(code);
  }, []);

  const readPlace = useCallback(async (place: string): Promise<PlaceBoard | null> => {
    try {
      const answer = await fetch(`${API}?place=${encodeURIComponent(place)}`);
      return answer.ok ? ((await answer.json()) as PlaceBoard) : null;
    } catch {
      return null;
    }
  }, []);

  const pickPlace = useCallback(
    async (place: string) => {
      setPicked(place);
      setPickedBoard(null);
      const found = await readPlace(place);
      if (found) setPickedBoard(found);
    },
    [readPlace],
  );

  // Read once in the browser, so the page built on the server matches it.
  useEffect(() => {
    const open = () => {
      const saved = readMine();
      setNow(fixedNow ?? new Date());
      setPractice(window.location.hostname.endsWith('.workers.dev') || window.location.hostname === 'localhost');
      if (saved) {
        setMine(saved);
        setAdding(false);
        void readPlace(saved.place).then((found) => found && setHere(found));
      }
      // birdleague.app/firstbird?place=CA-097 opens on Sonoma County, for a
      // local paper or a bird club to link to.
      const linked = new URLSearchParams(window.location.search).get('place');
      if (linked && isKnownPlace(linked)) {
        setRegion(regionOf(linked));
        if (linked !== regionOf(linked)) setLocal(linked);
        show(regionOf(linked));
        void pickPlace(linked);
      }
    };
    open();
  }, [fixedNow, pickPlace, readPlace, show]);

  // A page left open overnight opens at midnight by itself.
  useEffect(() => {
    if (fixedNow) return;
    const tick = () =>
      setNow((had) => {
        const next = new Date();
        return had && had.toDateString() === next.toDateString() ? had : next;
      });
    const timer = window.setInterval(tick, 15_000);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('pageshow', tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('pageshow', tick);
    };
  }, [fixedNow]);

  useEffect(() => {
    if (!undo) return;
    const timer = window.setTimeout(() => setUndo(null), UNDO_MS);
    return () => window.clearTimeout(timer);
  }, [undo]);

  const phase: Phase | null = now ? (practice ? 'open' : phaseAt(now)) : null;
  const showing = phase === 'open' || phase === 'after';

  useEffect(() => {
    if (!showing) return;
    let left = REFRESHES;
    let gone = false;
    const read = async () => {
      try {
        const answer = await fetch(API);
        if (!answer.ok) throw new Error(String(answer.status));
        const found = (await answer.json()) as BoardAnswer;
        if (gone) return;
        // An answer from just before this visitor's own bird never takes it back off the map.
        const justAdded = Date.now() - addedAt.current < 30_000;
        setBoard((had) => (justAdded && found.total < had.total ? had : found));
        setBoardFailed(false);
      } catch {
        if (!gone) setBoardFailed(true);
      }
    };
    void read();
    if (phase === 'after') return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (left-- <= 0) return window.clearInterval(timer);
      void read();
    }, REFRESH_MS);
    return () => {
      gone = true;
      window.clearInterval(timer);
    };
  }, [phase, showing]);

  const scrollToMap = () => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    mapTop.current?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  };

  const place = region === ELSEWHERE || localPlaces(region).length === 1 ? region : local;
  const ready = Boolean(bird && place);

  const add = async () => {
    if (sending) return;
    if (!bird || !place) {
      setError(
        !bird
          ? 'Type a bird and tap it in the list, or tap “I don’t know its name.”'
          : !region
            ? 'Choose a state or province.'
            : isCanadian(region)
              ? 'Choose the nearest city.'
              : 'Choose a county, or “I’m not sure.”',
      );
      return;
    }
    setSending(true);
    setError(null);
    const what = `${bird} ${place}`;
    if (trying.current.what !== what) trying.current = { what, tap: randomWord() };
    const { tap } = trying.current;
    try {
      const answer = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bird, place, tap }),
      });
      const result = (await answer.json()) as AddAnswer;
      if (!result.ok) {
        setError(ERRORS[result.error] ?? ERRORS.busy);
        return;
      }
      const added: Mine = { bird, place, other: mine !== null };
      addedAt.current = Date.now();
      trying.current = { what: '', tap: '' };
      setMine(added);
      setUndo(result.undo);
      if (!mine) keepMine(added);
      setBoard(result.board);
      setBoardFailed(false);
      setHere(result.here);
      setPicked(null);
      setAdding(false);
      setCopied(false);
      setByHand('');
      if (place !== ELSEWHERE) {
        show(region);
        backToWhole.current = window.setTimeout(() => setView(null), STAY_LOCAL_MS);
      }
      scrollToMap();
      window.setTimeout(() => done.current?.focus({ preventScroll: true }), 0);
    } catch {
      setError(ERRORS.busy);
    } finally {
      setSending(false);
    }
  };

  const takeBack = async () => {
    if (!undo || !mine || sending) return;
    setSending(true);
    setError(null);
    try {
      const answer = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ undo }),
      });
      const result = (await answer.json()) as UndoAnswer;
      if (!result.ok) {
        setError(ERRORS[result.error] ?? ERRORS.busy);
        if (result.error !== 'busy') setUndo(null);
        return;
      }
      if (!mine.other) keepMine(null);
      setMine(mine.other ? readMine() : null);
      setUndo(null);
      setBoard(result.board);
      setBird(null);
      setAdding(true);
    } catch {
      setError(ERRORS.busy);
    } finally {
      setSending(false);
    }
  };

  const share = async () => {
    if (!mine) return;
    const whose = mine.other ? 'A' : 'My';
    const text =
      mine.bird === UNNAMED
        ? `${whose} first bird of ${YEAR} is on the map. What was yours?`
        : `${whose} first bird of ${YEAR}: ${mine.bird}. What was yours?`;
    const url = 'https://birdleague.app/firstbird';
    try {
      if (!navigator.share) throw new Error('no share sheet');
      await navigator.share({ text, url });
    } catch (problem) {
      if (problem instanceof Error && problem.name === 'AbortError') return; // they closed the share sheet
      try {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setCopied(true);
      } catch {
        setByHand(`${text} ${url}`);
      }
    }
  };

  const again = () => {
    setAdding(true);
    setBird(null);
    setUndo(null);
    setError(null);
  };

  const regions = useMemo(() => {
    const sums = new Map<string, number>();
    for (const [id, n] of board.lights) {
      if (id !== ELSEWHERE) sums.set(regionOf(id), (sums.get(regionOf(id)) ?? 0) + n);
    }
    return [...sums].sort((a, b) => b[1] - a[1] || regionName(a[0]).localeCompare(regionName(b[0])));
  }, [board.lights]);

  // On a state, its own counties and cities; "I'm not sure" has no name to list.
  const locals = useMemo(
    () => (view ? board.lights.filter(([id]) => regionOf(id) === view && id !== view).sort((a, b) => b[1] - a[1]) : []),
    [board.lights, view],
  );

  /** A tap on the whole map opens a state; a tap inside one opens a light. */
  const tapMap = (tapped: string) => {
    show(view ?? regionOf(tapped));
    void pickPlace(tapped);
  };
  const wholeMap = () => {
    show(null);
    setPicked(null);
  };

  const shownPlace = pickedBoard?.place === picked ? pickedBoard : null;
  const pickedCount = shownPlace?.total ?? board.lights.reduce((sum, [id, n]) => sum + (id === picked || regionOf(id) === picked ? n : 0), 0);
  const paused = Boolean(board.paused);
  const days = now ? daysUntilOpen(now) : 0;

  let line = '';
  if (phase === 'before') line = 'What will be the first bird you see or hear? Add it here on January 1, and your part of the map lights up.';
  if (phase === 'open') line = 'What was the first bird you saw or heard? Add it by January 7, and your part of the map lights up.';
  if (phase === 'after') line = 'What people saw or heard first, January 1 to 7.';

  let under = '';
  if (phase === 'before') under = days <= 1 ? 'The map opens at midnight' : `The map opens in ${days} days`;
  else if (showing && board.total > 0) {
    under = `${count(board.total, 'first bird', 'first birds')} in ${count(regions.length, 'state or province', 'states and provinces')}`;
  } else if (boardFailed) under = 'The count isn’t loading right now. You can still add your bird.';
  else if (phase === 'open') under = 'No birds yet';

  return (
    <SiteFrame page="/firstbird">
      <main className={styles.page}>
        <section className={styles.sky}>
          {practice && <p className={styles.practice}>Practice map. Birds added here don’t count.</p>}
          <h1 className={styles.title}>First Bird of {YEAR}</h1>
          <p className={styles.sub}>{line}</p>

          <div ref={mapTop} className={styles.mapBox}>
            <FirstBirdMap
              className={styles.map}
              lights={showing ? board.lights : EMPTY.lights}
              region={view}
              mine={mine?.place ?? null}
              picked={picked}
              onPick={tapMap}
              label={
                board.total > 0
                  ? `Map of the US and Canada with a light for each of ${count(board.lights.length, 'place', 'places')} with a first bird. The lists below hold the same counts.`
                  : 'Map of the US and Canada, dark until the first birds come in.'
              }
            />
            {view && (
              <button type="button" className={styles.whole} onClick={wholeMap}>
                Whole map
              </button>
            )}
          </div>

          <div className={styles.under} aria-live="polite">
            {picked && showing ? (
              <>
                <p className={styles.underMain}>
                  {fullName(picked)}: {count(pickedCount, 'first bird', 'first birds')}
                </p>
                {shownPlace && shownPlace.total > 0 && (
                  <p className={styles.underMore}>
                    {shownPlace.birds.length > 0 ? listed(shownPlace.birds.slice(0, 4)) : 'Nobody knew its name.'}
                  </p>
                )}
              </>
            ) : (
              <>
                <p className={styles.underMain}>{under}</p>
                {showing && board.total > 0 && <p className={styles.underMore}>{view ? 'Tap a light to see its birds.' : 'Tap a state or province to see its birds.'}</p>}
              </>
            )}
          </div>
        </section>

        <div className={styles.columns}>
          {phase === 'before' && (
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Friday, January 1</h2>
              <p className={styles.body}>
                The first bird you see out your window counts. So does the owl you hear at midnight. Come back and add it
                any time through January 7.
              </p>
              <a className={styles.primary} href="/first-bird-2027.ics">
                Put it on my calendar
              </a>
            </section>
          )}

          {phase === 'open' && adding && !paused && (
            <form
              className={styles.card}
              onSubmit={(event) => {
                event.preventDefault();
                void add();
              }}
            >
              <BirdBox
                bird={bird}
                label={mine ? 'Their first bird' : 'Your first bird'}
                onBird={(name) => {
                  setBird(name);
                  setError(null);
                }}
              />
              <PlaceBox
                region={region}
                local={local}
                onRegion={(code) => {
                  setRegion(code);
                  setLocal('');
                  setError(null);
                  setPicked(null);
                  show(code && code !== ELSEWHERE ? code : null);
                }}
                onLocal={(id) => {
                  setLocal(id);
                  setError(null);
                }}
              />
              <button type="submit" data-count="Add a first bird" className={ready ? styles.primary : `${styles.primary} ${styles.waiting}`} disabled={sending}>
                {sending ? 'Adding...' : `Add ${mine ? 'this' : 'my'} ${bird && bird !== UNNAMED ? bird : 'first bird'}`}
              </button>
              {error && (
                <p className={styles.problem} role="alert">
                  {error}
                </p>
              )}
              <p className={styles.keep}>
                We keep the bird, the place you pick and the hour. No name, no email, and we never check your location.
              </p>
            </form>
          )}

          {phase === 'open' && adding && paused && (
            <section className={styles.card}>
              <p className={styles.body}>{ERRORS.paused}</p>
            </section>
          )}

          {showing && !adding && mine && (
            <section className={styles.card}>
              <h2 ref={done} tabIndex={-1} className={styles.cardTitle}>
                {mine.other ? 'Their' : 'Your'} {mine.bird === UNNAMED ? 'bird' : mine.bird} is{' '}
                {mine.place === ELSEWHERE ? 'counted' : 'on the map'}
              </h2>
              {here && here.total > 0 && (
                <>
                  <p className={styles.body}>
                    {fullName(mine.place)}: {count(here.total, 'first bird', 'first birds')}
                    {phase === 'open' && ' so far'}
                  </p>
                  {here.birds.length > 1 && <Bars rows={here.birds.slice(0, 5).map(([name, n]) => [name, name, n])} />}
                </>
              )}
              <button type="button" data-count="Share a first bird" className={styles.primary} onClick={share}>
                {copied ? 'Copied' : 'Share it'}
              </button>
              {byHand && (
                <p role="status" className={styles.byHand}>
                  <span>Copy this into a text:</span> {byHand}
                </p>
              )}
              {phase === 'open' && !paused && (
                <button type="button" className={styles.textButton} onClick={again}>
                  Add someone else’s first bird
                </button>
              )}
              {undo && (
                <button type="button" className={styles.textButton} onClick={takeBack}>
                  Wrong bird? Take it back
                </button>
              )}
              {error && (
                <p className={styles.problem} role="alert">
                  {error}
                </p>
              )}
              <p className={styles.more}>
                <a href="/guess">Guess the bird</a>
                <a href="/merch">Bird shirts</a>
              </p>
            </section>
          )}

          {(phase === 'before' || phase === 'after' || !adding) && <AppCard bird={adding ? null : (mine?.bird ?? null)} env={env} />}

          {showing && board.birds.length > 0 && (
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Most common first birds</h2>
              <Bars rows={board.birds.slice(0, 8).map(([name, n]) => [name, name, n])} />
            </section>
          )}

          {showing && regions.length > 0 && (
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>
                {view && locals.length > 0 ? `Most first birds in ${regionName(view)}` : 'Most first birds by state or province'}
              </h2>
              <Bars
                rows={
                  view && locals.length > 0
                    ? locals.slice(0, 8).map(([id, n]) => [id, shortName(id), n])
                    : regions.slice(0, 8).map(([code, n]) => [code, regionName(code), n])
                }
                onRow={(id) => {
                  show(regionOf(id));
                  void pickPlace(id);
                  scrollToMap();
                }}
              />
            </section>
          )}

          {phase === 'open' && adding && <AppCard bird={null} env={env} />}
        </div>
      </main>
    </SiteFrame>
  );
}

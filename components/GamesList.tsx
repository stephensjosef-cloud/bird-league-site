'use client';

import Image from 'next/image';
import { useSyncExternalStore } from 'react';
import { phaseAt, YEAR, type Phase } from '@/lib/first-bird/rules';
import { timeLeft } from '@/lib/race';
import styles from '@/app/games/games.module.css';

// The cards on /games. Two of the games know what day it is: the race has a
// prize until it ends, and First Bird moves to the top for the week it is open.

const never = () => () => {};

const FIRST_BIRD: Record<Phase, string> = {
  before: 'Add the first bird you see or hear to the map, January 1 to 7.',
  open: 'Add the first bird you saw or heard to the map, by January 7.',
  after: 'What people saw or heard first, January 1 to 7.',
};

export default function GamesList() {
  // The page is built in December and read later, so it takes the date from the visitor once it is up.
  const phase = useSyncExternalStore<Phase>(never, () => phaseAt(new Date()), () => 'before');
  const racing = useSyncExternalStore(never, () => timeLeft(Date.now()) !== null, () => true);

  const games = [
    {
      name: 'Guess the bird',
      href: '/guess',
      picture: '/games/guess.jpg',
      line: 'Name painted birds from a close-up.',
      prize: null,
    },
    {
      name: 'Race 10 birds',
      href: '/race',
      picture: '/games/race.jpg',
      line: 'Name ten painted birds. The fastest time wins.',
      prize: racing ? 'Number 1 at the end of December 31, Pacific time, wins a bird shirt. 18 or older, US only.' : null,
    },
    { name: `First Bird of ${YEAR}`, href: '/firstbird', picture: '/games/first-bird.jpg', line: FIRST_BIRD[phase], prize: null },
  ];
  if (phase === 'open') games.unshift(...games.splice(2, 1));

  return (
    <ul className={styles.list}>
      {games.map((game) => (
        <li key={game.href}>
          <a href={game.href} className={styles.card}>
            <Image src={game.picture} alt="" width={720} height={480} sizes="(min-width: 700px) 340px, 120px" className={styles.picture} priority />
            <div className={styles.words}>
              <h2 className={styles.name}>{game.name}</h2>
              <p className={styles.line}>{game.line}</p>
              {game.prize && <p className={styles.prize}>{game.prize}</p>}
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}

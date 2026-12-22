'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { MERCH, type MerchItem } from '@/lib/merch';
import { bySize, checkoutUrl, loadShirts, type Variant } from '@/lib/merch-shop';
import styles from '@/app/merch/merch.module.css';

type BagLine = { id: string; name: string; choice: string; price: number; quantity: number };
type Stock = Record<string, Variant[]>;

const BAG_KEY = 'merch-bag';

/** The bag from earlier in this tab, or an empty one. */
function savedBag(): BagLine[] {
  try {
    const lines: unknown = JSON.parse(sessionStorage.getItem(BAG_KEY) ?? '[]');
    return Array.isArray(lines) ? (lines as BagLine[]) : [];
  } catch {
    return [];
  }
}

const money = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);
const colorName = (c: string) => c.replace(/^White\s*\/\s*/, '');

export default function MerchShop() {
  const [stock, setStock] = useState<Stock | null>(null);
  const [failed, setFailed] = useState(false);
  const [kept, setBag] = useState<BagLine[] | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      setStock(await loadShirts(MERCH.map((m) => m.handle)));
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the shop answers
    void load();
    setBag(savedBag());
    // Coming back from checkout can restore the page as it was left.
    const onShow = () => setLeaving(false);
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, [load]);

  useEffect(() => {
    if (!kept) return;
    try {
      sessionStorage.setItem(BAG_KEY, JSON.stringify(kept));
    } catch {
      // Private browsing can refuse storage. The bag still works on this page.
    }
  }, [kept]);

  // The bag always shows the shop's current price, and marks a shirt that sold out.
  const live = new Map(Object.values(stock ?? {}).flatMap((vs) => vs.map((v) => [v.id, v] as const)));
  const bag = (kept ?? []).map((l) => {
    const v = live.get(l.id);
    return { ...l, price: v?.price ?? l.price, soldOut: stock !== null && !v?.available };
  });

  const add = (item: MerchItem, v: Variant) => {
    setProblem(null);
    setBag((old) => {
      const lines = old ?? [];
      return lines.some((l) => l.id === v.id)
        ? lines.map((l) => (l.id === v.id ? { ...l, quantity: Math.min(l.quantity + 1, 20) } : l))
        : [
            ...lines,
            {
              id: v.id,
              name: item.name,
              choice: [v.color && colorName(v.color), v.size].filter(Boolean).join(', '),
              price: v.price,
              quantity: 1,
            },
          ];
    });
  };

  const change = (id: string, by: number) => {
    setProblem(null);
    setBag((lines) =>
      (lines ?? []).map((l) => (l.id === id ? { ...l, quantity: Math.min(l.quantity + by, 20) } : l)).filter((l) => l.quantity > 0),
    );
  };

  const checkout = async () => {
    setLeaving(true);
    setProblem(null);
    try {
      const url = await checkoutUrl(bag);
      if (url) {
        window.location.assign(url);
        return;
      }
      setProblem('The shop could not fill this bag. Remove any shirt marked sold out, or try fewer of one shirt.');
      await load();
    } catch {
      setProblem('Checkout did not open. Please try again.');
    }
    setLeaving(false);
  };

  const count = bag.reduce((n, l) => n + l.quantity, 0);
  const total = bag.reduce((n, l) => n + l.quantity * l.price, 0);

  return (
    <>
      {failed && !stock && (
        <p className={styles.notice} role="alert">
          The sizes did not load.{' '}
          <button type="button" className={styles.textButton} onClick={() => void load()}>
            Try again
          </button>
        </p>
      )}
      <ul className={styles.grid}>
        {MERCH.map((item, i) => (
          <li key={item.handle}>
            <Shirt item={item} variants={stock?.[item.handle]} loaded={stock !== null}
              failed={failed}
              busy={leaving} first={i < 2} onAdd={add} />
          </li>
        ))}
      </ul>

      <div aria-live="polite" className={styles.srOnly}>
        {count > 0 ? `${count} in your bag` : ''}
      </div>
      {count > 0 && (
        <section className={styles.bag} aria-label="Your bag">
          <div className={styles.bagInner}>
            <ul className={styles.lines}>
              {bag.map((l) => (
                <li key={l.id} className={styles.line}>
                  <span className={styles.lineName}>
                    {l.name} <span className={styles.lineChoice}>{l.choice}</span>
                    {l.soldOut && <span className={styles.problem}> Sold out</span>}
                  </span>
                  <span className={styles.qty}>
                    <button type="button" disabled={leaving} onClick={() => change(l.id, -1)} aria-label={`One fewer ${l.name}, ${l.choice}`}>
                      −
                    </button>
                    <span>{l.quantity}</span>
                    <button type="button" disabled={leaving} onClick={() => change(l.id, 1)} aria-label={`One more ${l.name}, ${l.choice}`}>
                      +
                    </button>
                  </span>
                </li>
              ))}
            </ul>
            <div className={styles.pay}>
              {problem && (
                <p className={styles.problem} role="alert">
                  {problem}
                </p>
              )}
              <button type="button" className={`btn-cta-orange ${styles.checkout}`} onClick={checkout} disabled={leaving || bag.some((l) => l.soldOut)}>
                {leaving ? 'Opening checkout' : `Check out · ${money(total)}`}
              </button>
              <p className={styles.plus}>Plus shipping and tax</p>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function Shirt({
  item,
  variants,
  loaded,
  failed,
  busy,
  first,
  onAdd,
}: {
  item: MerchItem;
  variants: Variant[] | undefined;
  loaded: boolean;
  failed: boolean;
  busy: boolean;
  first: boolean;
  onAdd: (item: MerchItem, v: Variant) => void;
}) {
  const [picked, setPicked] = useState(item.color);
  const [size, setSize] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  const all = variants ?? [];
  const colors = [...new Set(all.flatMap((v) => (v.color ? [v.color] : [])))];
  const color = colors.length === 0 ? null : colors.includes(picked) ? picked : colors[0];
  const sizes = [...new Set(all.map((v) => v.size))].sort(bySize);
  const find = (s: string) => all.find((v) => v.size === s && v.color === color);
  const chosen = size ? find(size) : undefined;
  const ready = chosen?.available ? chosen : undefined;
  const lowest = all.length ? Math.min(...all.map((v) => v.price)) : null;
  const varies = all.some((v) => v.price !== lowest);
  const remote = color && color !== item.color ? all.find((v) => v.color === color)?.image : null;
  const soldOut = loaded && !all.some((v) => v.available);

  return (
    <div className={styles.card}>
      <Image
        src={remote ?? `/merch/${item.photo}.jpg`}
        unoptimized={Boolean(remote)}
        alt={`${item.name}: ${item.art}`}
        width={900}
        height={900}
        sizes="(min-width: 960px) 340px, (min-width: 600px) 45vw, 92vw"
        className={styles.img}
        priority={first}
      />
      <div className={styles.row}>
        <h2 className={styles.name}>{item.name}</h2>
        <span className={styles.price}>
          {ready ? money(ready.price) : lowest !== null && `${varies ? 'From ' : ''}${money(lowest)}`}
        </span>
      </div>
      <p className={styles.garment}>{item.garment}</p>

      {colors.length > 1 && (
        <fieldset className={styles.options}>
          <legend>{item.colorLabel ?? 'Color'}</legend>
          {colors.map((c) => (
            <button
              key={c}
              type="button"
              className={styles.pill}
              aria-pressed={c === color}
              onClick={() => {
                setPicked(c);
                setAdded(false);
              }}
            >
              {item.colorLabel ? colorName(c) : c}
            </button>
          ))}
        </fieldset>
      )}
      <fieldset className={styles.options}>
        <legend>Size</legend>
        {sizes.map((s) => {
          const ok = find(s)?.available ?? false;
          return (
            <button
              key={s}
              type="button"
              className={styles.pill}
              aria-pressed={ok && s === size}
              disabled={!ok}
              aria-label={ok ? s : `${s}, sold out`}
              onClick={() => {
                setSize(s);
                setAdded(false);
              }}
            >
              {s}
            </button>
          );
        })}
      </fieldset>
      <button
        type="button"
        className={`btn-cta-navy ${styles.add}`}
        disabled={!ready || busy}
        onClick={() => {
          if (!ready) return;
          onAdd(item, ready);
          setAdded(true);
          setTimeout(() => setAdded(false), 2000);
        }}
      >
        {!loaded ? (failed ? 'Sizes did not load' : 'Loading sizes') : soldOut ? 'Sold out' : !ready ? 'Pick a size' : added ? 'Added' : 'Add to bag'}
      </button>
    </div>
  );
}

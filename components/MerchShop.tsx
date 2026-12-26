'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { MERCH, SIZE_CHART, type MerchItem } from '@/lib/merch';
import { bySize, checkoutUrl, loadShirts, MAX_SHIRTS, usShipping, type Variant } from '@/lib/merch-shop';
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

export default function MerchShop() {
  const [stock, setStock] = useState<Stock | null>(null);
  const [failed, setFailed] = useState(false);
  const [kept, setBag] = useState<BagLine[] | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [quote, setQuote] = useState<{ bag: string; price: number | null } | null>(null);
  const chart = useRef<HTMLDialogElement>(null);

  const load = useCallback(async () => {
    setFailed(false);
    const shirts = () => loadShirts(MERCH.map((m) => m.handle));
    try {
      // The shop's first answer sometimes fails and the next one works (seen 2026-12-26), so ask twice before saying so.
      setStock(
        await shirts().catch(async () => {
          await new Promise((done) => setTimeout(done, 800));
          return shirts();
        }),
      );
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
        ? lines.map((l) => (l.id === v.id ? { ...l, quantity: l.quantity + 1 } : l))
        : [
            ...lines,
            {
              id: v.id,
              name: item.name,
              choice: [v.color, v.size].filter(Boolean).join(', '),
              price: v.price,
              quantity: 1,
            },
          ];
    });
  };

  const change = (id: string, by: number) => {
    setProblem(null);
    setBag((lines) =>
      (lines ?? []).map((l) => (l.id === id ? { ...l, quantity: l.quantity + by } : l)).filter((l) => l.quantity > 0),
    );
  };

  const openChart = () => {
    chart.current?.showModal();
    // Opening moves the focus to Close at the bottom, which can scroll a small phone past the chart.
    if (chart.current) chart.current.scrollTop = 0;
  };

  const checkout = async () => {
    setLeaving(true);
    setProblem(null);
    try {
      const url = await checkoutUrl(bag);
      if (url) {
        window.location.assign(url);
        // If the checkout never opens, the button can be pressed again.
        window.setTimeout(() => setLeaving(false), 10_000);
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
  const full = count >= MAX_SHIRTS;

  // US shipping for exactly this bag. Without an answer the bag says "plus shipping" and no price.
  const bagKey = bag.map((l) => `${l.id}*${l.quantity}`).join();
  useEffect(() => {
    if (!bagKey) return;
    let current = true;
    const lines = bagKey.split(',').map((l) => ({ id: l.split('*')[0], quantity: Number(l.split('*')[1]) }));
    const wait = setTimeout(() => {
      usShipping(lines)
        .then((price) => current && setQuote({ bag: bagKey, price }))
        .catch(() => {});
    }, 300);
    return () => {
      current = false;
      clearTimeout(wait);
    };
  }, [bagKey]);
  const shipping = quote?.bag === bagKey ? quote.price : null;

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
              failed={failed} busy={leaving} full={full} first={i === 0} onAdd={add}
              onChart={openChart} />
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
                    <button type="button" disabled={leaving || full} onClick={() => change(l.id, 1)} aria-label={`One more ${l.name}, ${l.choice}`}>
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
              <button type="button" data-count="Shirt checkout" className={`btn-cta-orange ${styles.checkout}`} onClick={checkout} disabled={leaving || count > MAX_SHIRTS || bag.some((l) => l.soldOut)}>
                {leaving ? 'Opening checkout' : `Check out · ${money(total)}`}
              </button>
              <p className={styles.plus}>
                {shipping === null
                  ? 'Plus shipping and tax'
                  : shipping === 0
                    ? 'Free US shipping, plus tax'
                    : `Plus ${money(shipping)} US shipping, and tax`}
              </p>
              {full && <p className={styles.plus}>{MAX_SHIRTS} shirts is the most per order.</p>}
            </div>
          </div>
        </section>
      )}

      <dialog
        ref={chart}
        className={styles.chart}
        aria-labelledby="size-chart"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className={styles.chartInner}>
          <h2 id="size-chart" className={styles.name}>
            Size chart, in inches
          </h2>
          <p className={styles.chartNote}>
            Adult sizes, and they run big on purpose. The size that matches your chest fits loose. For a regular fit, go
            one size down.
          </p>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Size</th>
                <th scope="col">Your chest</th>
                <th scope="col">Shirt width</th>
                <th scope="col">Shirt length</th>
              </tr>
            </thead>
            <tbody>
              {SIZE_CHART.map((row) => (
                <tr key={row.size}>
                  <th scope="row">{row.size}</th>
                  <td>{row.chest}</td>
                  <td>{row.width}</td>
                  <td>{row.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={styles.chartNote}>Shirt width is measured with the shirt lying flat, armpit to armpit.</p>
          <form method="dialog">
            <button className={`btn-cta-navy ${styles.add}`}>Close</button>
          </form>
        </div>
      </dialog>
    </>
  );
}

function Shirt({
  item,
  variants,
  loaded,
  failed,
  busy,
  full,
  first,
  onAdd,
  onChart,
}: {
  item: MerchItem;
  variants: Variant[] | undefined;
  loaded: boolean;
  failed: boolean;
  busy: boolean;
  full: boolean;
  first: boolean;
  onAdd: (item: MerchItem, v: Variant) => void;
  onChart: () => void;
}) {
  const shown = Object.keys(item.photos);
  const [picked, setPicked] = useState(shown[0]);
  const [size, setSize] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [whole, setWhole] = useState(false);
  const [asked, setAsked] = useState(false);
  const sizeRow = useRef<HTMLFieldSetElement>(null);

  const all = variants ?? [];
  const place = (c: string) => (shown.includes(c) ? shown.indexOf(c) : shown.length);
  const sold = [...new Set(all.flatMap((v) => (v.color ? [v.color] : [])))].sort((a, b) => place(a) - place(b));
  // Until the shop answers, the colours pictured here hold the row's place.
  const colors = loaded ? sold : shown;
  const color = colors.length === 0 ? null : colors.includes(picked) ? picked : colors[0];
  const sizes = [...new Set(all.map((v) => v.size))].sort(bySize);
  const find = (s: string) => all.find((v) => v.size === s && v.color === color);
  const chosen = size ? find(size) : undefined;
  const ready = chosen?.available ? chosen : undefined;
  const lowest = all.length ? Math.min(...all.map((v) => v.price)) : null;
  const varies = all.some((v) => v.price !== lowest);
  const soldOut = loaded && !all.some((v) => v.available);
  // A colour the shop added since the pictures here were made shows the shop's own picture.
  const photo = item.photos[color ?? picked];
  const remote = photo ? null : all.find((v) => v.color === color)?.image;
  const picture = (view: 'close' | 'whole') => remote ?? `/merch/${photo ?? item.photos[shown[0]]}-${view}.jpg`;
  const alt = `${item.name}${color ? `, ${color.toLowerCase()} shirt` : ''}: ${item.art}`;
  const sizesAt = '(min-width: 960px) 340px, (min-width: 600px) 46vw, 92vw';

  return (
    <div className={styles.card}>
      <div className={styles.picture}>
        <Image src={picture('close')} unoptimized={Boolean(remote)} alt={whole ? '' : alt} width={950} height={950}
          sizes={sizesAt} className={styles.img} loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : 'auto'} />
        <Image src={picture('whole')} unoptimized={Boolean(remote)} alt={whole ? alt : ''} width={1200} height={1200}
          sizes={sizesAt} className={`${styles.img} ${styles.whole}`} data-on={whole} />
        <button type="button" className={styles.view} onClick={() => setWhole(!whole)}
          aria-label={whole ? `See the art on ${item.name} up close` : `See the whole ${item.name} shirt`}>
          <span>{whole ? 'Up close' : 'Whole shirt'}</span>
        </button>
      </div>
      <div className={styles.body}>
        <div className={styles.row}>
          <h2 className={styles.name}>{item.name}</h2>
          <span className={styles.price}>
            {ready ? money(ready.price) : lowest !== null && `${varies ? 'From ' : ''}${money(lowest)}`}
          </span>
        </div>
        <p className={styles.garment}>
          {item.garment}
          {colors.length === 1 && `, ${colors[0].toLowerCase()}`}
        </p>

        {colors.length > 1 && (
          <fieldset className={styles.options}>
            <legend>Color</legend>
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
                {c}
              </button>
            ))}
          </fieldset>
        )}
        <fieldset ref={sizeRow} className={`${styles.options} ${styles.sizes}`}>
          <legend className={asked && !ready ? styles.problem : undefined}>{asked && !ready ? 'Pick a size first' : 'Size'}</legend>
          {sizes.map((s) => {
            const v = find(s);
            const ok = v?.available ?? false;
            const extra = v && lowest !== null ? v.price - lowest : 0;
            return (
              <button
                key={s}
                type="button"
                className={styles.pill}
                aria-pressed={ok && s === size}
                disabled={!ok}
                aria-label={ok && v ? `${s}, ${money(v.price)}` : `${s}, sold out`}
                onClick={() => {
                  setSize(s);
                  setAdded(false);
                }}
              >
                {s}
                {ok && extra > 0 && <small> +{money(extra)}</small>}
              </button>
            );
          })}
        </fieldset>
        <button type="button" className={`${styles.textButton} ${styles.chartLink}`} onClick={onChart}>
          Size chart
        </button>
        <button
          type="button"
          data-count="Put a shirt in the bag"
          className={`btn-cta-navy ${styles.add}`}
          disabled={!loaded || soldOut || busy || full}
          onClick={() => {
            if (!ready) {
              setAsked(true);
              sizeRow.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
              return;
            }
            onAdd(item, ready);
            setAdded(true);
            setTimeout(() => setAdded(false), 2000);
          }}
        >
          {!loaded ? (failed ? 'Sizes did not load' : 'Loading sizes') : soldOut ? 'Sold out' : !ready ? 'Pick a size' : added ? 'Added' : 'Add to bag'}
        </button>
      </div>
    </div>
  );
}

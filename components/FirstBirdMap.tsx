'use client';

import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import map from '@/lib/first-bird/map.json';
import { regionOf, spotOf } from '@/lib/first-bird/places';
import type { Counted } from '@/lib/first-bird/rules';

// The map on /firstbird: the US and Canada before dawn, with one light for every
// county or city that has a first bird. More birds make a bigger light, and a
// state warms up as its birds come in.

type Box = [number, number, number, number];
const REGIONS = Object.entries(map.regions as unknown as Record<string, { d: string; box: Box }>);
const WHOLE: Box = [0, 0, map.width, map.height];

const LIGHTS_ON_MS = 1600;
const LIGHT_FADE_MS = 500;
const FLY_MS = 900;
const PULSE_MS = 1500;

const boxFor = (region: string | null): Box => {
  const found = region ? REGIONS.find(([code]) => code === region) : undefined;
  if (!found) return WHOLE;
  const [x0, y0, x1, y1] = found[1].box;
  // Room around the edge, and never so close that one small state fills the screen.
  const pad = Math.max(14, (170 - Math.max(x1 - x0, y1 - y0)) / 2);
  return [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
};

// Alaska and Hawaii are drawn beside Mexico, so they leave when the map flies to
// another state, and everything else leaves when it flies to one of them.
const sheetOf = (region: string | null): string => (region === 'AK' || region === 'HI' ? region : 'main');

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** A soft gold glow, drawn once and stamped for every light. */
function makeGlow(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,244,214,1)');
  g.addColorStop(0.16, 'rgba(255,214,120,0.95)');
  g.addColorStop(0.34, 'rgba(240,180,41,0.42)');
  g.addColorStop(1, 'rgba(240,180,41,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return c;
}

type Light = { place: string; x: number; y: number; n: number; from: number };

type Props = {
  lights: Counted[];
  /** The state or province to fly to; null for the whole map. */
  region: string | null;
  /** The place the visitor just added a bird in. */
  mine: string | null;
  picked: string | null;
  onPick: (place: string) => void;
  label: string;
  className?: string;
};

export default function FirstBirdMap({ lights, region, mine, picked, onPick, label, className }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef({
    lights: [] as Light[],
    heat: new Map<string, number>(),
    view: WHOLE,
    from: WHOLE,
    to: WHOLE,
    flyAt: 0,
    region: null as string | null,
    shown: new Map<string, number>(),
    mineAt: 0,
    mine: null as string | null,
    picked: null as string | null,
    frame: 0,
  });
  const art = useRef<{ glow: HTMLCanvasElement; land: [string, Path2D][] } | null>(null);
  const draw = useRef<() => void>(() => {});

  const start = useCallback(() => {
    if (!scene.current.frame) scene.current.frame = requestAnimationFrame(() => draw.current());
  }, []);

  /** Map units to screen: scale and offset that fit the current view in the canvas. */
  const fit = useCallback((view: Box, w: number, h: number) => {
    const s = Math.min(w / (view[2] - view[0]), h / (view[3] - view[1]));
    return { s, dx: w / 2 - (s * (view[0] + view[2])) / 2, dy: h / 2 - (s * (view[1] + view[3])) / 2 };
  }, []);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    art.current ??= { glow: makeGlow(), land: REGIONS.map(([code, r]) => [code, new Path2D(r.d)]) };
    const { glow, land } = art.current;
    const st = scene.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');

    draw.current = () => {
      st.frame = 0;
      const now = performance.now();
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
      }
      let moving = false;

      const t = still.matches ? 1 : Math.min(1, (now - st.flyAt) / FLY_MS);
      if (t < 1) moving = true;
      const e = ease(t);
      st.view = st.from.map((v, i) => v + (st.to[i] - v) * e) as Box;
      const { s, dx, dy } = fit(st.view, w, h);
      const wide = fit(WHOLE, w, h).s;
      const near = Math.min(2.2, Math.sqrt(s / wide)); // lights grow a little as the map comes closer
      // The more lights there are, the smaller each one is, or the East becomes one blaze.
      const crowd = Math.max(0.62, 2.2 - 0.5 * Math.log10(Math.max(1, st.lights.length)));
      const each = near * Math.sqrt(w / 390) * crowd;
      const shown = (region: string): number => {
        const sheet = sheetOf(region);
        const want = st.region === null || sheetOf(st.region) === sheet ? 1 : 0;
        const had = st.shown.get(sheet) ?? 1;
        const at = had + (want - had) * e;
        if (t === 1) st.shown.set(sheet, want);
        return at;
      };

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, el.width, el.height);
      ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * dx, dpr * dy);
      ctx.lineJoin = 'round';
      ctx.lineWidth = 0.8 / s;
      ctx.strokeStyle = 'rgba(255,255,255,0.26)';
      for (const [code, shape] of land) {
        ctx.globalAlpha = shown(code);
        if (!ctx.globalAlpha) continue;
        const heat = Math.min(1, Math.log10(1 + (st.heat.get(code) ?? 0)) / 2.4);
        ctx.fillStyle = 'rgba(255,255,255,0.07)';
        ctx.fill(shape);
        if (heat > 0) {
          ctx.fillStyle = `rgba(232,99,42,${0.1 + heat * 0.42})`;
          ctx.fill(shape);
        }
        ctx.stroke(shape);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      for (const light of st.lights) {
        const on = still.matches ? 1 : Math.min(1, Math.max(0, (now - light.from) / LIGHT_FADE_MS));
        if (on < 1) moving = true;
        if (on === 0) continue;
        const size = each * Math.min(4.8 + 2.4 * Math.log2(light.n), 22) * (2 - on);
        ctx.globalAlpha = on * shown(regionOf(light.place));
        ctx.drawImage(glow, light.x * s + dx - size, light.y * s + dy - size, size * 2, size * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      const ring = (place: string | null, radius: number, alpha: number, width: number) => {
        const at = place ? spotOf(place) : null;
        if (!at || !place || shown(regionOf(place)) < 0.5) return;
        ctx.beginPath();
        ctx.arc(at[0] * s + dx, at[1] * s + dy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
        ctx.lineWidth = width;
        ctx.stroke();
      };
      if (st.picked && st.picked !== st.mine) ring(st.picked, 9, 0.9, 1.5);
      if (st.mine) {
        ring(st.mine, 10, 1, 2);
        const pulse = (now - st.mineAt) / PULSE_MS;
        if (!still.matches && pulse < 4) {
          moving = true;
          const p = pulse % 1;
          ring(st.mine, 10 + p * 34, 0.8 * (1 - p), 2);
        }
      }
      if (moving) start();
    };

    const watch = new ResizeObserver(start);
    watch.observe(el);
    start();
    return () => {
      watch.disconnect();
      cancelAnimationFrame(st.frame);
      st.frame = 0;
    };
  }, [fit, start]);

  // New counts: lights already on stay on, new ones come up one after another.
  useEffect(() => {
    const st = scene.current;
    const before = new Map(st.lights.map((l) => [l.place, l]));
    const now = performance.now();
    const heat = new Map<string, number>();
    const next: Light[] = [];
    for (const [place, n] of lights) {
      const at = spotOf(place);
      if (!at) continue;
      heat.set(regionOf(place), (heat.get(regionOf(place)) ?? 0) + n);
      const had = before.get(place);
      const wait = place === mine ? 0 : Math.random() * LIGHTS_ON_MS;
      next.push({ place, x: at[0], y: at[1], n, from: had ? had.from : now + wait });
    }
    st.lights = next;
    st.heat = heat;
    start();
  }, [lights, mine, start]);

  useEffect(() => {
    const st = scene.current;
    const to = boxFor(region);
    if (to.every((v, i) => v === st.to[i])) return;
    st.region = region;
    st.from = st.view;
    st.to = to;
    st.flyAt = performance.now();
    start();
  }, [region, start]);

  useEffect(() => {
    const st = scene.current;
    if (mine !== st.mine) st.mineAt = performance.now();
    st.mine = mine;
    st.picked = picked;
    start();
  }, [mine, picked, start]);

  const tap = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const st = scene.current;
    const { s, dx, dy } = fit(st.view, box.width, box.height);
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;

    // From the whole map, a tap opens the state or province under it, or the
    // nearest light's for a tap just off the coast.
    if (!region) {
      const ctx = event.currentTarget.getContext('2d');
      ctx?.setTransform(1, 0, 0, 1, 0, 0);
      const under = art.current?.land.find(([, shape]) => ctx?.isPointInPath(shape, (x - dx) / s, (y - dy) / s));
      if (under) return onPick(under[0]);
    }
    let best: Light | null = null;
    let reach = 26;
    for (const light of st.lights) {
      if (st.shown.get(sheetOf(regionOf(light.place))) === 0) continue;
      const far = Math.hypot(light.x * s + dx - x, light.y * s + dy - y);
      if (far < reach) {
        reach = far;
        best = light;
      }
    }
    if (best) onPick(region ? best.place : regionOf(best.place));
  };

  return <canvas ref={canvas} className={className} role="img" aria-label={label} onPointerUp={tap} />;
}

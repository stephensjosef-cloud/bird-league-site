'use client';

import { useSyncExternalStore } from 'react';

const never = () => () => {};

/** The visitor's own year, so a page built in December is right in January. */
export default function CopyrightYear() {
  const year = useSyncExternalStore(
    never,
    () => new Date().getFullYear(),
    () => 2026,
  );
  return <>Copyright {year} Bird League</>;
}

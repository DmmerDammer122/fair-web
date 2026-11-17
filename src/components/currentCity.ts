"use client";

import { useEffect, useSyncExternalStore } from "react";

// Lets a page (e.g. a fair's details) tell the header dropdown which city it belongs to.
// The value lives on `window` with a DOM event for changes, so it works even when the header and the page
// are bundled into separate chunks (a module-level variable would not be shared between them).

const EVENT = "fairapp:current-city";

declare global {
  interface Window {
    __fairappCurrentCity?: string | null;
  }
}

function setCurrentCity(slug: string | null) {
  window.__fairappCurrentCity = slug;
  window.dispatchEvent(new Event(EVENT));
}

export function useCurrentCity() {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener(EVENT, onChange);
      return () => window.removeEventListener(EVENT, onChange);
    },
    () => window.__fairappCurrentCity ?? null,
    () => null,
  );
}

/** Render on a page to mark which city it is about; cleared when the page unmounts. */
export function CurrentCity({ slug }: { slug: string }) {
  useEffect(() => {
    setCurrentCity(slug);
    return () => setCurrentCity(null);
  }, [slug]);
  return null;
}

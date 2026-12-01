"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { recordNavigation, startNavHistory } from "@/lib/navHistory";

/** Counts in-site page changes so `<BackButton>` knows whether history.back() stays on ZbritjaSot. */
export function NavHistoryTracker() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const lastUrl = useRef<string | null>(null);
  const popped = useRef(false);

  useEffect(() => {
    const onPop = () => {
      popped.current = true;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    const url = `${pathname}?${search}`;
    if (lastUrl.current === null) {
      lastUrl.current = url;
      startNavHistory(document.referrer, window.location.origin);
      return;
    }
    // Only a real URL change counts (effects can re-run without one, e.g. React's dev double-run).
    if (url === lastUrl.current) {
      return;
    }
    lastUrl.current = url;
    recordNavigation(popped.current);
    popped.current = false;
  }, [pathname, search]);

  return null;
}

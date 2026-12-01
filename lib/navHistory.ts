/**
 * How many in-app steps this tab can go back without leaving the site.
 *
 * The browser does not say whether the previous history entry belongs to us,
 * so the public layout counts client navigations here: +1 for a new page,
 * -1 for a back (popstate). A tab that arrived from another site, a bookmark,
 * or a shared link starts at 0, so "back" falls back to a parent page
 * instead of leaving ZbritjaSot.
 */
const KEY = "zs:nav-depth";

function read(): number {
  try {
    const value = Number(window.sessionStorage.getItem(KEY));
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  } catch {
    return 0;
  }
}

function write(value: number): void {
  try {
    window.sessionStorage.setItem(KEY, String(Math.max(0, value)));
  } catch {
    // Private mode / blocked storage: back buttons use their fallback.
  }
}

/** First render of the site in this document: keep the count only for an in-site reload. */
export function startNavHistory(referrer: string, origin: string): void {
  const fromSite = referrer !== "" && referrer.startsWith(origin);
  if (!fromSite) {
    write(0);
  }
}

/** A page change inside the site. `wasPop` is true for browser back/forward. */
export function recordNavigation(wasPop: boolean): void {
  write(read() + (wasPop ? -1 : 1));
}

export function canGoBackInApp(): boolean {
  return read() > 0;
}

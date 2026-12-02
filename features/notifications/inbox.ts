const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/** "tani", "5 min më parë", "3 orë më parë", "dje", or "02.12" for older entries. */
export function inboxTimeLabel(createdAt: string, now: Date = new Date()): string {
  const created = new Date(createdAt);
  const elapsed = now.getTime() - created.getTime();

  if (Number.isNaN(elapsed)) {
    return "";
  }
  if (elapsed < MINUTE) {
    return "tani";
  }
  if (elapsed < HOUR) {
    return `${Math.floor(elapsed / MINUTE)} min më parë`;
  }

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (created.getTime() >= startOfToday) {
    const hours = Math.floor(elapsed / HOUR);
    return hours === 1 ? "1 orë më parë" : `${hours} orë më parë`;
  }
  if (created.getTime() >= startOfToday - 24 * HOUR) {
    return "dje";
  }

  return `${String(created.getDate()).padStart(2, "0")}.${String(created.getMonth() + 1).padStart(2, "0")}`;
}

/**
 * Where a tap may go: only dashboard pages on this site. Anything else (external links,
 * protocol-relative `//host`, shopper paths) stays in the inbox.
 */
export function dashboardPath(url: string | null): string | null {
  if (typeof url !== "string" || !/^\/(admin|biz)(\/|$|\?)/.test(url) || url.includes("\\")) {
    return null;
  }
  return url;
}

/** Badge text: hidden at 0, capped at 9+. */
export function unreadBadge(count: number): string | null {
  if (count <= 0) {
    return null;
  }
  return count > 9 ? "9+" : String(count);
}

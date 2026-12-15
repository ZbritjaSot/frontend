/** Supermarket masthead colours; all carry white text. Keep in sync with mobile's `flyerLook.ts`. */
export const FLYER_TONES = ["#c8102e", "#0b4ea2", "#0f6b3a", "#b84300", "#6b2d5c", "#14332a"] as const;

/** Stable per shop, so one shop's flyers look like a family. */
export function flyerTone(seed: string): string {
  let hash = 0;
  for (const char of seed) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return FLYER_TONES[hash % FLYER_TONES.length];
}

/** "-30%" when every product shares one discount, "deri -60%" when they differ. */
export function flyerDiscountLabel(folder: {
  lead_discount_percent?: number | null;
  discount_percents?: number[];
}): string | null {
  const percents = (folder.discount_percents ?? []).filter((percent) => percent > 0);
  const lead = percents.length > 0 ? Math.max(...percents) : (folder.lead_discount_percent ?? 0);
  if (lead <= 0) {
    return null;
  }
  const label = `-${Math.round(lead)}%`;
  return new Set(percents).size > 1 ? `deri ${label}` : label;
}

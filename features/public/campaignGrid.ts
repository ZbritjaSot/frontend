/** Portrait flyer grid: two pages across on phones, up to five on wide screens. */
export const CAMPAIGN_GRID_COLUMNS = "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";

export function campaignGridClass(columns: string): string {
  return `m-0 grid list-none gap-x-3 gap-y-7 p-0 sm:gap-x-4 ${columns}`;
}

/** Homepage: fifteen flyers, three full rows of five from lg up. */
export const CAMPAIGN_HOME_GRID_COLUMNS = "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5";

/** Rendered page width per breakpoint. */
export const CAMPAIGN_CARD_IMAGE_SIZES =
  "(max-width: 639px) 45vw, (max-width: 1023px) 30vw, (max-width: 1279px) 22vw, 230px";

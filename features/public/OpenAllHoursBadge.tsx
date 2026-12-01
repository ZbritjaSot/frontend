import { OPEN_ALL_HOURS_LABEL } from "@/lib/openingHours";

/** Compact "24/7" mark beside a shop name or on a shop card. */
export function OpenAllHoursBadge() {
  return (
    <span
      role="img"
      aria-label={OPEN_ALL_HOURS_LABEL}
      title={OPEN_ALL_HOURS_LABEL}
      className="inline-flex shrink-0 items-center rounded-full bg-accent px-2 py-0.5 text-[0.68rem] leading-4 font-extrabold tracking-wide text-charcoal tabular-nums"
    >
      24/7
    </span>
  );
}

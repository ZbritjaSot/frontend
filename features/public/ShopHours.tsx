import { OpenAllHoursBadge } from "@/features/public/OpenAllHoursBadge";
import { WEEKDAY_NAMES, formatDayHours, isClosingSoon } from "@/lib/openingHours";
import type { PublicBusiness } from "@/types";

/**
 * Shop page hours: the 24/7 mark, or "open now" plus the week.
 * Renders nothing when the shop has not entered its hours.
 */
export function ShopHours({ business }: { business: PublicBusiness }) {
  const days = business.opening_hours ?? [];

  if (business.is_open_24_7) {
    return (
      <p className="mt-4 mb-0 flex items-center gap-2 text-sm font-semibold">
        <OpenAllHoursBadge />
        Hapur gjithë kohën, çdo ditë
      </p>
    );
  }

  if (days.length === 0) {
    return null;
  }

  const closingSoon = business.open_now === true && isClosingSoon(days);

  return (
    <details className="group mt-4 max-w-sm text-sm">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus [&::-webkit-details-marker]:hidden">
        {business.open_now != null ? (
          <span className={business.open_now ? "text-accent-fg" : "text-danger"}>
            {business.open_now ? "Hapur tani" : "Mbyllur tani"}
          </span>
        ) : null}
        {closingSoon ? <span data-testid="shop-closing-soon">Mbyllet së shpejti</span> : null}
        <span className="text-muted underline-offset-2 group-open:underline">Orari</span>
      </summary>
      <dl className="m-0 mt-1 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
        {days.map((day) => (
          <div key={day.weekday} className="contents">
            <dt className="text-muted">{WEEKDAY_NAMES[day.weekday]}</dt>
            <dd className="m-0 tabular-nums">{formatDayHours(day)}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

import type { OpeningHoursDay } from "@/types";

/** ISO weekday (1 = Monday) → Albanian day name. */
export const WEEKDAY_NAMES: Record<number, string> = {
  1: "E hënë",
  2: "E martë",
  3: "E mërkurë",
  4: "E enjte",
  5: "E premte",
  6: "E shtunë",
  7: "E diel",
};

export const OPEN_ALL_HOURS_LABEL = "Hapur 24/7";

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const CLOSING_TIME = /^(([01]\d|2[0-3]):[0-5]\d|24:00)$/;

/** True when the closing time runs past midnight into the next day. */
export function isOvernight(day: Pick<OpeningHoursDay, "opens_at" | "closes_at">): boolean {
  // Closing at 00:00 or 24:00 is midnight at the end of the same day.
  if (!day.opens_at || !day.closes_at || day.closes_at === "24:00" || day.closes_at === "00:00") {
    return false;
  }
  return day.closes_at <= day.opens_at;
}

/** "08:00–22:00", "18:00–06:00 (të nesërmen)", "Gjithë ditën" or "Mbyllur". */
export function formatDayHours(day: OpeningHoursDay): string {
  if (day.is_closed || !day.opens_at || !day.closes_at) {
    return "Mbyllur";
  }
  if (day.opens_at === "00:00" && day.closes_at === "24:00") {
    return "Gjithë ditën";
  }
  const range = `${day.opens_at}–${day.closes_at}`;
  return isOvernight(day) ? `${range} (të nesërmen)` : range;
}

/** A blank 7-day week for the editor: 08:00–22:00 every day. */
export function defaultWeek(): OpeningHoursDay[] {
  return [1, 2, 3, 4, 5, 6, 7].map((weekday) => ({
    weekday,
    is_closed: false,
    opens_at: "08:00",
    closes_at: "22:00",
  }));
}

/** The stored week, or the default week when nothing is stored yet. Always Monday first. */
export function editableWeek(days: OpeningHoursDay[]): OpeningHoursDay[] {
  if (days.length !== 7) {
    return defaultWeek();
  }
  return [...days].sort((a, b) => a.weekday - b.weekday);
}

/** Client-side check mirroring the API rules. Keyed by weekday. */
export function weekErrors(days: OpeningHoursDay[]): Record<number, string> {
  const errors: Record<number, string> = {};
  for (const day of days) {
    if (day.is_closed) {
      continue;
    }
    if (!day.opens_at || !TIME.test(day.opens_at)) {
      errors[day.weekday] = "Shkruaj orën e hapjes (p.sh. 08:00).";
    } else if (!day.closes_at || !CLOSING_TIME.test(day.closes_at)) {
      errors[day.weekday] = "Shkruaj orën e mbylljes (p.sh. 22:00 ose 24:00).";
    } else if (day.opens_at === day.closes_at) {
      errors[day.weekday] = "Hapja dhe mbyllja s’mund të jenë njëjtë. Për gjithë ditën: 00:00–24:00.";
    }
  }
  return errors;
}

export type DayMode = "open" | "all-day" | "closed";

export function dayMode(day: OpeningHoursDay): DayMode {
  if (day.is_closed) {
    return "closed";
  }
  return day.opens_at === "00:00" && day.closes_at === "24:00" ? "all-day" : "open";
}

/** Switch a day's mode, keeping its times when going back to "open". */
export function withDayMode(day: OpeningHoursDay, mode: DayMode): OpeningHoursDay {
  if (mode === "closed") {
    return { ...day, is_closed: true };
  }
  if (mode === "all-day") {
    return { ...day, is_closed: false, opens_at: "00:00", closes_at: "24:00" };
  }
  const fromAllDay = dayMode(day) === "all-day";
  return {
    ...day,
    is_closed: false,
    opens_at: fromAllDay || !day.opens_at ? "08:00" : day.opens_at,
    closes_at: fromAllDay || !day.closes_at ? "22:00" : day.closes_at,
  };
}

/** API payload: closed days carry no times. */
export function toPayload(days: OpeningHoursDay[]): OpeningHoursDay[] {
  return days.map((day) =>
    day.is_closed ? { weekday: day.weekday, is_closed: true, opens_at: null, closes_at: null } : day,
  );
}

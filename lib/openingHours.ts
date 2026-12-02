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

/** Short Albanian day names for compact summaries. */
export const WEEKDAY_SHORT: Record<number, string> = {
  1: "Hën",
  2: "Mar",
  3: "Mër",
  4: "Enj",
  5: "Pre",
  6: "Sht",
  7: "Die",
};

/**
 * Live formatting while typing a time: digits only, the colon appears by itself.
 * "8" → "8:", "08" → "08:", "0830" → "08:30", "2200" → "22:00". A first digit
 * that cannot start a two-digit hour (3–9, or 2 then 5–9) is read as a one-digit hour.
 * Deleting right after an auto colon removes the digit before it, so backspace never sticks.
 */
export function typeTime(next: string, previous = ""): string {
  let digits = next.replace(/\D+/g, "");
  if (previous.endsWith(":") && next === previous.slice(0, -1)) {
    digits = digits.slice(0, -1);
  }
  if (digits === "") {
    return "";
  }
  const oneDigitHour = digits[0]! > "2" || (digits[0] === "2" && digits.length > 1 && digits[1]! > "4");
  const hourLength = oneDigitHour ? 1 : 2;
  digits = digits.slice(0, hourLength + 2);
  if (digits.length < hourLength) {
    return digits;
  }
  return `${digits.slice(0, hourLength)}:${digits.slice(hourLength)}`;
}

/**
 * Completes a typed time when the field is left: "8:" → "08:00", "8:3" → "08:30",
 * "22:" → "22:00". Empty stays empty; anything out of range is left as typed so
 * validation can point at it.
 */
export function completeTime(value: string): string {
  const match = /^(\d{1,2}):?(\d{0,2})$/.exec(value.trim());
  if (!match) {
    return value.trim();
  }
  const hour = Number(match[1]);
  const minutes = match[2]!.length === 1 ? `${match[2]}0` : match[2]!.padEnd(2, "0");
  if (hour > 24 || Number(minutes) > 59) {
    return value.trim();
  }
  return `${String(hour).padStart(2, "0")}:${minutes}`;
}

export function toMinutes(time: string | null): number {
  const match = time ? /^(\d{2}):(\d{2})$/.exec(time) : null;
  return match ? Number(match[1]) * 60 + Number(match[2]) : 0;
}

/** Midnight as a closing time is always stored as 24:00 so the editor has one way to say it. */
export function normalizeWeek(days: OpeningHoursDay[]): OpeningHoursDay[] {
  return days.map((day) => (day.closes_at === "00:00" ? { ...day, closes_at: "24:00" } : day));
}

export type HoursPreset = { id: string; label: string; week: () => OpeningHoursDay[] };

function weekOf(hours: (weekday: number) => [string, string] | null): OpeningHoursDay[] {
  return [1, 2, 3, 4, 5, 6, 7].map((weekday) => {
    const range = hours(weekday);
    return range
      ? { weekday, is_closed: false, opens_at: range[0], closes_at: range[1] }
      : { weekday, is_closed: true, opens_at: null, closes_at: null };
  });
}

export const HOURS_PRESETS: HoursPreset[] = [
  { id: "every-day", label: "Çdo ditë 08–22", week: () => weekOf(() => ["08:00", "22:00"]) },
  { id: "sunday-off", label: "Hën–Sht, e diel mbyllur", week: () => weekOf((d) => (d === 7 ? null : ["08:00", "22:00"])) },
  { id: "office", label: "Ditët e punës 08–16", week: () => weekOf((d) => (d >= 6 ? null : ["08:00", "16:00"])) },
];

function sameHours(a: OpeningHoursDay, b: OpeningHoursDay): boolean {
  return a.is_closed === b.is_closed && (a.is_closed || (a.opens_at === b.opens_at && a.closes_at === b.closes_at));
}

/**
 * How customers read the week, consecutive equal days grouped:
 * "Hën–Pre 08:00–22:00 · Sht 09:00–15:00 · Die mbyllur".
 */
export function summarizeWeek(days: OpeningHoursDay[]): string[] {
  const sorted = [...days].sort((a, b) => a.weekday - b.weekday);
  const groups: { from: OpeningHoursDay; to: OpeningHoursDay }[] = [];
  for (const day of sorted) {
    const last = groups.at(-1);
    if (last && sameHours(last.to, day) && last.to.weekday === day.weekday - 1) {
      last.to = day;
    } else {
      groups.push({ from: day, to: day });
    }
  }
  return groups.map(({ from, to }) => {
    const span = from.weekday === to.weekday ? WEEKDAY_SHORT[from.weekday] : `${WEEKDAY_SHORT[from.weekday]}–${WEEKDAY_SHORT[to.weekday]}`;
    return `${span} ${formatDayHours(from).replace("Mbyllur", "mbyllur").replace("Gjithë ditën", "gjithë ditën")}`;
  });
}

/** A stretch of the 24-hour bar, as fractions 0–1. `spill` = the previous day's overnight shift running into this morning. */
export type DaySegment = { start: number; end: number; spill: boolean };

export function daySegments(days: OpeningHoursDay[], weekday: number): DaySegment[] {
  const byDay = new Map(days.map((day) => [day.weekday, day]));
  const segments: DaySegment[] = [];
  const previous = byDay.get(weekday === 1 ? 7 : weekday - 1);
  if (previous && !previous.is_closed && isOvernight(previous)) {
    segments.push({ start: 0, end: toMinutes(previous.closes_at) / 1440, spill: true });
  }
  const today = byDay.get(weekday);
  if (today && !today.is_closed && today.opens_at && today.closes_at) {
    const start = toMinutes(today.opens_at);
    const close = today.closes_at === "24:00" || today.closes_at === "00:00" ? 1440 : toMinutes(today.closes_at);
    segments.push({ start: start / 1440, end: (close > start ? close : 1440) / 1440, spill: false });
  }
  return segments;
}

/** Minutes of the Kosovo day (0–1439) and ISO weekday (1 = Monday) for an instant. */
function kosovoClock(now: Date): { weekday: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Belgrade",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const weekday = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(get("weekday")) + 1;
  return { weekday, minutes: (Number(get("hour")) % 24) * 60 + Number(get("minute")) };
}

export const CLOSING_SOON_MINUTES = 60;

/**
 * True during the last hour before the shop closes, for the shift it is in right now
 * (today's, or yesterday's overnight shift still running). False when closed or 24/7.
 */
export function isClosingSoon(days: OpeningHoursDay[], now: Date = new Date()): boolean {
  const { weekday, minutes } = kosovoClock(now);
  if (weekday < 1) {
    return false;
  }
  const byDay = new Map(days.map((day) => [day.weekday, day]));
  const yesterday = byDay.get(weekday === 1 ? 7 : weekday - 1);
  if (yesterday && !yesterday.is_closed && yesterday.closes_at && isOvernight(yesterday)) {
    const left = toMinutes(yesterday.closes_at) - minutes;
    if (left > 0) {
      return left <= CLOSING_SOON_MINUTES;
    }
  }
  const today = byDay.get(weekday);
  if (!today || today.is_closed || !today.opens_at || !today.closes_at) {
    return false;
  }
  if (isOvernight(today)) {
    // Closes tomorrow: the warning comes from tomorrow's pass over this shift above.
    return false;
  }
  const opens = toMinutes(today.opens_at);
  const closes = today.closes_at === "24:00" || today.closes_at === "00:00" ? 1440 : toMinutes(today.closes_at);
  return minutes >= opens && minutes < closes && closes - minutes <= CLOSING_SOON_MINUTES;
}

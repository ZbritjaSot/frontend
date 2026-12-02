import { describe, expect, it } from "vitest";
import {
  completeTime,
  daySegments,
  HOURS_PRESETS,
  normalizeWeek,
  summarizeWeek,
  typeTime,
  dayMode,
  defaultWeek,
  editableWeek,
  formatDayHours,
  isOvernight,
  toPayload,
  weekErrors,
  withDayMode,
  isClosingSoon,
} from "@/lib/openingHours";

const day = (opens_at: string | null, closes_at: string | null, is_closed = false) => ({
  weekday: 1,
  is_closed,
  opens_at,
  closes_at,
});

describe("formatDayHours", () => {
  it("formats a normal day", () => {
    expect(formatDayHours(day("08:00", "22:00"))).toBe("08:00–22:00");
  });

  it("marks overnight shifts", () => {
    expect(formatDayHours(day("18:00", "06:00"))).toBe("18:00–06:00 (të nesërmen)");
    expect(isOvernight(day("18:00", "06:00"))).toBe(true);
    expect(isOvernight(day("06:00", "24:00"))).toBe(false);
    expect(isOvernight(day("08:00", "00:00"))).toBe(false);
  });

  it("names closed and full days", () => {
    expect(formatDayHours(day(null, null, true))).toBe("Mbyllur");
    expect(formatDayHours(day("00:00", "24:00"))).toBe("Gjithë ditën");
  });
});

describe("editableWeek", () => {
  it("falls back to the default week when hours are not set", () => {
    expect(editableWeek([])).toEqual(defaultWeek());
  });

  it("sorts a stored week Monday first", () => {
    const stored = defaultWeek().reverse();
    expect(editableWeek(stored).map((item) => item.weekday)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
});

describe("weekErrors", () => {
  it("accepts closed, overnight and full days", () => {
    expect(
      weekErrors([day(null, null, true), { ...day("18:00", "06:00"), weekday: 2 }, { ...day("00:00", "24:00"), weekday: 3 }]),
    ).toEqual({});
  });

  it("rejects missing, malformed and equal times", () => {
    expect(Object.keys(weekErrors([day("", "22:00")]))).toEqual(["1"]);
    expect(Object.keys(weekErrors([day("24:00", "06:00")]))).toEqual(["1"]);
    expect(Object.keys(weekErrors([day("08:00", "08:00")]))).toEqual(["1"]);
  });
});

describe("day modes", () => {
  it("round-trips open, all-day and closed", () => {
    const open = day("09:00", "17:00");
    const allDay = withDayMode(open, "all-day");
    expect(dayMode(allDay)).toBe("all-day");
    expect(allDay).toMatchObject({ opens_at: "00:00", closes_at: "24:00" });

    const closed = withDayMode(open, "closed");
    expect(dayMode(closed)).toBe("closed");
    expect(withDayMode(closed, "open")).toMatchObject({ opens_at: "09:00", closes_at: "17:00" });
    expect(withDayMode(allDay, "open")).toMatchObject({ opens_at: "08:00", closes_at: "22:00" });
  });

  it("drops times from closed days in the payload", () => {
    expect(toPayload([withDayMode(day("09:00", "17:00"), "closed")])[0]).toEqual({
      weekday: 1,
      is_closed: true,
      opens_at: null,
      closes_at: null,
    });
  });
});

describe("week summary", () => {
  it("groups consecutive equal days", () => {
    expect(summarizeWeek(HOURS_PRESETS[1]!.week())).toEqual(["Hën–Sht 08:00–22:00", "Die mbyllur"]);
    expect(summarizeWeek(HOURS_PRESETS[2]!.week())).toEqual(["Hën–Pre 08:00–16:00", "Sht–Die mbyllur"]);
  });

  it("keeps overnight and different days apart", () => {
    const week = defaultWeek().map((day) =>
      day.weekday === 5 ? { ...day, opens_at: "18:00", closes_at: "06:00" } : day,
    );
    expect(summarizeWeek(week)).toEqual([
      "Hën–Enj 08:00–22:00",
      "Pre 18:00–06:00 (të nesërmen)",
      "Sht–Die 08:00–22:00",
    ]);
  });
});

describe("timeline segments", () => {
  it("draws the day, and an overnight shift spilling into the next morning", () => {
    const week = defaultWeek().map((day) =>
      day.weekday === 5 ? { ...day, opens_at: "18:00", closes_at: "06:00" } : day,
    );
    expect(daySegments(week, 5)).toEqual([{ start: 0.75, end: 1, spill: false }]);
    expect(daySegments(week, 6)).toEqual([
      { start: 0, end: 0.25, spill: true },
      { start: 8 / 24, end: 22 / 24, spill: false },
    ]);
  });

  it("treats a 24:00 close as the end of the day and a Sunday shift as spilling into Monday", () => {
    const week = defaultWeek().map((day) =>
      day.weekday === 7 ? { ...day, opens_at: "22:00", closes_at: "02:00" } : { ...day, closes_at: "24:00" },
    );
    expect(daySegments(week, 1)[0]).toEqual({ start: 0, end: 2 / 24, spill: true });
    expect(daySegments(week, 2)).toEqual([{ start: 8 / 24, end: 1, spill: false }]);
  });

  it("has no segments for a closed day", () => {
    expect(daySegments([{ weekday: 1, is_closed: true, opens_at: null, closes_at: null }], 1)).toEqual([]);
  });
});

describe("typed times", () => {
  it("adds the colon by itself while typing digits", () => {
    expect(typeTime("0")).toBe("0");
    expect(typeTime("08")).toBe("08:");
    expect(typeTime("08:3")).toBe("08:3");
    expect(typeTime("0830")).toBe("08:30");
    expect(typeTime("08:305")).toBe("08:30");
    expect(typeTime("2200")).toBe("22:00");
    expect(typeTime("ab1x2")).toBe("12:");
  });

  it("reads 3–9 (and 25–29) as a one-digit hour", () => {
    expect(typeTime("8")).toBe("8:");
    expect(typeTime("830")).toBe("8:30");
    expect(typeTime("25")).toBe("2:5");
    expect(typeTime("24")).toBe("24:");
  });

  it("lets backspace remove the digit before an auto colon", () => {
    expect(typeTime("08", "08:")).toBe("0");
    expect(typeTime("8", "8:")).toBe("");
  });

  it("completes a time when leaving the field", () => {
    expect(completeTime("8:")).toBe("08:00");
    expect(completeTime("8:3")).toBe("08:30");
    expect(completeTime("22:")).toBe("22:00");
    expect(completeTime("0")).toBe("00:00");
    expect(completeTime("24:")).toBe("24:00");
    expect(completeTime("")).toBe("");
    expect(completeTime("25:00")).toBe("25:00");
    expect(normalizeWeek([day("08:00", "00:00")])[0]!.closes_at).toBe("24:00");
  });
});

describe("isClosingSoon", () => {
  const week = (opens: string, closes: string) =>
    [1, 2, 3, 4, 5, 6, 7].map((weekday) => ({ weekday, is_closed: false, opens_at: opens, closes_at: closes }));
  // 2026-12-02 is a Wednesday; winter, so Kosovo is UTC+1.
  const at = (hhmm: string) => new Date(`2026-12-02T${hhmm}:00+01:00`);
  it("shows only in the last hour while open", () => {
    const days = week("08:00", "22:00");
    expect(isClosingSoon(days, at("20:59"))).toBe(false);
    expect(isClosingSoon(days, at("21:00"))).toBe(true);
    expect(isClosingSoon(days, at("21:59"))).toBe(true);
    expect(isClosingSoon(days, at("22:00"))).toBe(false);
    expect(isClosingSoon(days, at("07:30"))).toBe(false);
  });
  it("handles overnight shifts after midnight", () => {
    const days = week("18:00", "02:00");
    expect(isClosingSoon(days, at("23:30"))).toBe(false);
    expect(isClosingSoon(days, at("01:30"))).toBe(true);
    expect(isClosingSoon(days, at("02:00"))).toBe(false);
  });
});

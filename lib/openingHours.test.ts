import { describe, expect, it } from "vitest";
import {
  dayMode,
  defaultWeek,
  editableWeek,
  formatDayHours,
  isOvernight,
  toPayload,
  weekErrors,
  withDayMode,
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

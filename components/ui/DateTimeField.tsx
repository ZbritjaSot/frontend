"use client";

import { ChevronLeftIcon, ChevronRightIcon, KeyboardArrowDownIcon } from "@/components/ui/icons";
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { SelectField } from "@/components/ui/SelectField";
import { formatCalendarDateSq, formatMonthYearSq, formatWeekdayDateSq } from "@/lib/format";
import { triggerClass } from "@/lib/ui";

const dayClass =
  "aspect-square cursor-pointer appearance-none rounded-md border-0 bg-transparent text-[0.8125rem] font-semibold text-ink hover:bg-slate/12 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus";
const navClass =
  "inline-flex size-8 cursor-pointer appearance-none items-center justify-center rounded-lg border border-line bg-elevated text-lg leading-none text-ink hover:border-accent hover:text-accent-fg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus";

const WEEKDAYS = ["H", "M", "M", "E", "P", "S", "D"] as const;

/** Six weeks: the most any month needs, used for every month. */
const CALENDAR_WEEKS = 6;
const CALENDAR_CELLS = CALENDAR_WEEKS * 7;

/**
 * Beside the clock on narrow rows (20–22rem), a long date ("22 qershor 2027")
 * wraps to two lines and a short one ("1 maj 2027") does not. Reserve both lines
 * there so picking a date never changes the field's height and shifts the form.
 * Below 20rem the date and clock stack, so the date always fits on one line.
 */
const DATE_TWO_LINE_RESERVE = "@min-[20rem]:@max-[22rem]:min-h-[4.375rem]";

const HOUR_OPTIONS = Array.from({ length: 24 }, (_, h) => ({
  value: String(h).padStart(2, "0"),
  label: String(h).padStart(2, "0"),
}));

const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, m) => ({
  value: String(m).padStart(2, "0"),
  label: String(m).padStart(2, "0"),
}));

type DateTimeFieldProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  id?: string;
  "aria-label"?: string;
  /** `card` shows the date, with the clock inside the calendar. */
  variant?: "row" | "card";
  caption?: string;
  /** Offer windows: hour only (`:00`). Subscriptions keep minutes. */
  hourOnly?: boolean;
  /** Calendar day only (`YYYY-MM-DD`); hides the clock. */
  dateOnly?: boolean;
  /** Inclusive upper bound as `YYYY-MM-DD` (e.g. today). */
  maxDate?: string;
  /** Inclusive lower bound as `YYYY-MM-DD` (e.g. today). */
  minDate?: string;
};

function parseLocal(
  value: string,
  dateOnly: boolean,
): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
} | null {
  if (dateOnly) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) {
      return null;
    }
    return {
      year: Number(match[1]),
      month: Number(match[2]),
      day: Number(match[3]),
      hour: 0,
      minute: 0,
    };
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!match) {
    return null;
  }
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: Number(match[4]),
    minute: Number(match[5]),
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function dayKey(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

function toValue(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  dateOnly: boolean,
): string {
  if (dateOnly) {
    return dayKey(year, month, day);
  }
  return `${dayKey(year, month, day)}T${pad2(hour)}:${pad2(minute)}`;
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

/** Monday-first index for calendar grid. */
function mondayIndex(year: number, month: number): number {
  const sundayBased = new Date(year, month - 1, 1).getDay();
  return (sundayBased + 6) % 7;
}

export function DateTimeField({
  value,
  onChange,
  disabled = false,
  id,
  "aria-label": ariaLabel,
  variant = "row",
  caption,
  hourOnly = false,
  dateOnly = false,
  maxDate,
  minDate,
}: DateTimeFieldProps) {
  const parsed = parseLocal(value, dateOnly);
  const maxParsed = maxDate ? parseLocal(maxDate, true) : null;
  const minParsed = minDate ? parseLocal(minDate, true) : null;
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [panelBox, setPanelBox] = useState<{
    left: number;
    width: number;
    maxHeight: number;
    top?: number;
    bottom?: number;
  } | null>(null);
  const [open, setOpen] = useState(false);
  /** null = follow the selected value’s month while the panel is open. */
  const [cursor, setCursor] = useState<{ year: number; month: number } | null>(
    null,
  );
  /** The one day in the grid that is in the tab order. */
  const [focusDay, setFocusDay] = useState<{
    year: number;
    month: number;
    day: number;
  } | null>(null);

  /**
   * DOM focus only follows `focusDay` into the grid when the grid keys or the
   * opening moved it. The month buttons keep their own focus.
   */
  const moveFocusRef = useRef(false);

  const now = new Date();
  const viewYear = cursor?.year ?? parsed?.year ?? now.getFullYear();
  const viewMonth = cursor?.month ?? parsed?.month ?? now.getMonth() + 1;

  function isAfterMax(year: number, month: number, day: number): boolean {
    return maxDate !== undefined && dayKey(year, month, day) > maxDate;
  }

  function isBeforeMin(year: number, month: number, day: number): boolean {
    return minDate !== undefined && dayKey(year, month, day) < minDate;
  }

  function isOutOfRange(year: number, month: number, day: number): boolean {
    return isAfterMax(year, month, day) || isBeforeMin(year, month, day);
  }

  function canShiftMonth(delta: number): boolean {
    const date = new Date(viewYear, viewMonth - 1 + delta, 1);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    if (delta > 0 && maxParsed) {
      return (
        year < maxParsed.year ||
        (year === maxParsed.year && month <= maxParsed.month)
      );
    }
    if (delta < 0 && minParsed) {
      return (
        year > minParsed.year ||
        (year === minParsed.year && month >= minParsed.month)
      );
    }
    return true;
  }

  useEffect(() => {
    if (!open) {
      return;
    }

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !rootRef.current?.contains(target) &&
        !panelRef.current?.contains(target)
      ) {
        setOpen(false);
        setCursor(null);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) {
        return;
      }
      // Only when the key came from this field, not from another control.
      const target = event.target;
      if (
        !(target instanceof Node) ||
        (!rootRef.current?.contains(target) && !panelRef.current?.contains(target))
      ) {
        return;
      }
      // Capture phase: the calendar closes first and a parent Modal does not
      // see this Escape, so it stays open.
      event.stopPropagation();
      event.preventDefault();
      moveFocusRef.current = false;
      setOpen(false);
      setCursor(null);
      setFocusDay(null);
      triggerRef.current?.focus();
    };

    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !focusDay || !moveFocusRef.current) {
      return;
    }
    moveFocusRef.current = false;
    const key = dayKey(focusDay.year, focusDay.month, focusDay.day);
    panelRef.current?.querySelector<HTMLButtonElement>(`[data-date="${key}"]`)?.focus();
  }, [open, focusDay]);

  useLayoutEffect(() => {
    if (!open) {
      return;
    }

    function place() {
      const trigger = rootRef.current?.querySelector("button");
      if (!trigger) {
        return;
      }
      const rect = trigger.getBoundingClientRect();
      const gap = 6;
      const edge = 12;
      const width = Math.min(296, Math.max(rect.width, 248), window.innerWidth - edge * 2);
      const left = Math.min(
        Math.max(edge, rect.left),
        window.innerWidth - width - edge,
      );
      const estimatedHeight = panelRef.current?.offsetHeight ?? 360;
      const spaceBelow = window.innerHeight - rect.bottom - gap - edge;
      const spaceAbove = rect.top - gap - edge;
      const openBelow =
        spaceBelow >= Math.min(estimatedHeight, 260) || spaceBelow >= spaceAbove;
      const maxHeight = Math.max(200, openBelow ? spaceBelow : spaceAbove);
      setPanelBox(
        openBelow
          ? { left, width, maxHeight, top: rect.bottom + gap }
          : { left, width, maxHeight, bottom: window.innerHeight - rect.top + gap },
      );
    }

    place();
    const frame = window.requestAnimationFrame(place);
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, variant, dateOnly]);

  const hour = String(parsed?.hour ?? 0).padStart(2, "0");
  const minute = hourOnly
    ? "00"
    : String(parsed?.minute ?? 0).padStart(2, "0");

  const label = parsed
    ? formatCalendarDateSq(parsed.year, parsed.month, parsed.day)
    : "Zgjidh datën";

  function commitDate(year: number, month: number, day: number) {
    if (isOutOfRange(year, month, day)) {
      return;
    }
    onChange(
      toValue(
        year,
        month,
        day,
        parsed?.hour ?? 0,
        hourOnly ? 0 : (parsed?.minute ?? 0),
        dateOnly,
      ),
    );
    setOpen(false);
    setCursor(null);
    setFocusDay(null);
    triggerRef.current?.focus();
  }

  function commitTime(nextHour: string, nextMinute: string) {
    const minuteValue = hourOnly ? 0 : Number(nextMinute);
    if (!parsed) {
      const d = new Date();
      onChange(
        toValue(
          d.getFullYear(),
          d.getMonth() + 1,
          d.getDate(),
          Number(nextHour),
          minuteValue,
          false,
        ),
      );
      return;
    }
    onChange(
      toValue(
        parsed.year,
        parsed.month,
        parsed.day,
        Number(nextHour),
        minuteValue,
        false,
      ),
    );
  }

  function shiftMonth(delta: number) {
    if (!canShiftMonth(delta)) {
      return;
    }
    const date = new Date(viewYear, viewMonth - 1 + delta, 1);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    setCursor({ year, month });
    const next = firstEnabledDay(year, month, focusDay?.day ?? parsed?.day ?? 1);
    if (next) {
      setFocusDay(next);
    }
  }

  function firstEnabledDay(
    year: number,
    month: number,
    preferredDay: number,
  ): { year: number; month: number; day: number } | null {
    const total = daysInMonth(year, month);
    const start = Math.min(Math.max(preferredDay, 1), total);
    if (!isOutOfRange(year, month, start)) {
      return { year, month, day: start };
    }
    for (let day = 1; day <= total; day += 1) {
      if (!isOutOfRange(year, month, day)) {
        return { year, month, day };
      }
    }
    return null;
  }

  function addDays(
    point: { year: number; month: number; day: number },
    delta: number,
  ): { year: number; month: number; day: number } {
    const date = new Date(point.year, point.month - 1, point.day + delta);
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
    };
  }

  function skipEnabled(
    target: { year: number; month: number; day: number },
    direction: 1 | -1,
    stayInMonth = false,
  ): { year: number; month: number; day: number } | null {
    const monthKey = target.year * 12 + target.month;
    let point = target;
    for (let step = 0; step < 800; step += 1) {
      if (stayInMonth && point.year * 12 + point.month !== monthKey) {
        break;
      }
      if (!isOutOfRange(point.year, point.month, point.day)) {
        return point;
      }
      point = addDays(point, direction);
    }
    if (!stayInMonth) {
      return null;
    }
    point = addDays(target, direction === 1 ? -1 : 1);
    for (let step = 0; step < 31; step += 1) {
      if (point.year * 12 + point.month !== monthKey) {
        break;
      }
      if (!isOutOfRange(point.year, point.month, point.day)) {
        return point;
      }
      point = addDays(point, direction === 1 ? -1 : 1);
    }
    return null;
  }

  function moveFocus(
    target: { year: number; month: number; day: number },
    direction: 1 | -1,
    stayInMonth = false,
  ) {
    const landed = skipEnabled(target, direction, stayInMonth);
    if (!landed) {
      return;
    }
    moveFocusRef.current = true;
    setCursor({ year: landed.year, month: landed.month });
    setFocusDay(landed);
  }

  function monthInRange(year: number, month: number): boolean {
    if (
      maxParsed &&
      (year > maxParsed.year || (year === maxParsed.year && month > maxParsed.month))
    ) {
      return false;
    }
    if (
      minParsed &&
      (year < minParsed.year || (year === minParsed.year && month < minParsed.month))
    ) {
      return false;
    }
    return true;
  }

  function onDayKeyDown(
    event: ReactKeyboardEvent<HTMLButtonElement>,
    day: number,
  ) {
    // The cell that got the key, not `focusDay`, so a stale roving day never
    // sends the move from the wrong date.
    const current = { year: viewYear, month: viewMonth, day };
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      commitDate(current.year, current.month, current.day);
      return;
    }

    let target: { year: number; month: number; day: number } | null = null;
    let direction: 1 | -1 = 1;
    if (event.key === "ArrowLeft") {
      target = addDays(current, -1);
      direction = -1;
    } else if (event.key === "ArrowRight") {
      target = addDays(current, 1);
    } else if (event.key === "ArrowUp") {
      target = addDays(current, -7);
      direction = -1;
    } else if (event.key === "ArrowDown") {
      target = addDays(current, 7);
    } else if (event.key === "Home") {
      const sundayBased = new Date(current.year, current.month - 1, current.day).getDay();
      target = addDays(current, -((sundayBased + 6) % 7));
    } else if (event.key === "End") {
      const sundayBased = new Date(current.year, current.month - 1, current.day).getDay();
      target = addDays(current, 6 - ((sundayBased + 6) % 7));
      direction = -1;
    } else if (event.key === "PageUp" || event.key === "PageDown") {
      const sign = event.key === "PageUp" ? -1 : 1;
      const delta = sign * (event.shiftKey ? 12 : 1);
      const date = new Date(current.year, current.month - 1 + delta, 1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      if (!monthInRange(year, month)) {
        event.preventDefault();
        return;
      }
      target = {
        year,
        month,
        day: Math.min(current.day, daysInMonth(year, month)),
      };
      direction = sign === 1 ? 1 : -1;
    } else {
      return;
    }

    event.preventDefault();
    const stayInMonth = event.key === "PageUp" || event.key === "PageDown";
    moveFocus(target, direction, stayInMonth);
  }

  function initialFocusDay(): { year: number; month: number; day: number } | null {
    if (parsed && !isOutOfRange(parsed.year, parsed.month, parsed.day)) {
      return { year: parsed.year, month: parsed.month, day: parsed.day };
    }
    const today = {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
    };
    if (!isOutOfRange(today.year, today.month, today.day)) {
      return today;
    }
    return firstEnabledDay(viewYear, viewMonth, 1);
  }

  const leading = mondayIndex(viewYear, viewMonth);
  const totalDays = daysInMonth(viewYear, viewMonth);
  const cells: Array<{ day: number | null; key: string }> = [];
  for (let i = 0; i < leading; i += 1) {
    cells.push({ day: null, key: `pad-${i}` });
  }
  for (let day = 1; day <= totalDays; day += 1) {
    cells.push({ day, key: `d-${day}` });
  }
  // Always six full weeks, so switching months never changes the panel's size
  // (or moves its header when the panel opens above the field).
  for (let i = cells.length; i < CALENDAR_CELLS; i += 1) {
    cells.push({ day: null, key: `tail-${i}` });
  }

  /** Date-picker dialog pattern: Tab and Shift+Tab loop inside the open panel. */
  function onPanelKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab") {
      return;
    }
    const panel = panelRef.current;
    if (!panel) {
      return;
    }
    const items = Array.from(
      panel.querySelectorAll<HTMLElement>(
        "button, input, select, textarea, [tabindex]",
      ),
    ).filter((el) => el.tabIndex >= 0 && !el.hasAttribute("disabled"));
    if (items.length === 0) {
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === panel)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function toggle() {
    if (open) {
      setOpen(false);
      setCursor(null);
      setFocusDay(null);
      return;
    }
    const start = initialFocusDay();
    moveFocusRef.current = start !== null;
    setFocusDay(start);
    if (start) {
      setCursor({ year: start.year, month: start.month });
    }
    setOpen(true);
  }

  const timeRow = dateOnly ? null : (
    <div
      className="grid w-full max-w-[9.5rem] shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-1.5 @min-[20rem]:w-[9.5rem] [&_ul]:min-w-[4.5rem]"
      aria-label="Ora"
    >
      <SelectField
        value={hour}
        onChange={(h) => commitTime(h, hourOnly ? "00" : minute)}
        options={HOUR_OPTIONS}
        disabled={disabled}
        aria-label="Ora"
        className="justify-center! px-2! tabular-nums"
      />
      <span className="font-bold text-muted" aria-hidden>
        :
      </span>
      <SelectField
        value={minute}
        onChange={(m) => commitTime(hour, m)}
        options={hourOnly ? [{ value: "00", label: "00" }] : MINUTE_OPTIONS}
        disabled={disabled || hourOnly}
        aria-label="Minutat"
        className="justify-center! px-2! tabular-nums"
      />
    </div>
  );

  return (
    <div
      className={`@container relative w-full ${open ? "z-30" : ""}`}
      ref={rootRef}
    >
      {variant === "card" ? (
        <button
          type="button"
          id={id}
          className={`flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-lg border bg-elevated px-4 py-3 text-left outline-2 outline-offset-1 hover:border-accent/40 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-55 ${
            open ? "border-accent/60" : "border-line"
          }`}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={ariaLabel ?? caption}
          disabled={disabled}
          ref={triggerRef}
          onClick={toggle}
        >
          {caption ? (
            <span className="text-xs font-bold tracking-[0.08em] text-muted uppercase">
              {caption}
            </span>
          ) : null}
          <span className="text-base font-semibold text-ink">{label}</span>
          {!dateOnly ? (
            <span className="text-sm font-semibold text-muted tabular-nums">
              {hour}:{minute}
            </span>
          ) : null}
        </button>
      ) : (
        <div className="flex flex-col gap-[0.45rem] @min-[20rem]:flex-row @min-[20rem]:items-center">
          <button
            type="button"
            id={id}
            className={`${triggerClass} @min-[20rem]:w-auto @min-[20rem]:min-w-0 @min-[20rem]:flex-1 ${DATE_TWO_LINE_RESERVE}`}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={ariaLabel}
            disabled={disabled}
            ref={triggerRef}
            onClick={toggle}
          >
            <span>{label}</span>
            <KeyboardArrowDownIcon
              fontSize="small"
              className={`shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
            />
          </button>
          {timeRow}
        </div>
      )}

      {open && typeof document !== "undefined"
        ? createPortal(
        <div
          ref={panelRef}
          id={panelId}
          data-focus-trap-ignore=""
          onKeyDown={onPanelKeyDown}
          className="fixed z-[105] overflow-y-auto overscroll-contain rounded-lg border border-line bg-elevated p-3.5 shadow-[0_12px_32px_var(--color-shadow)]"
          style={{
            left: panelBox?.left ?? 12,
            width: panelBox?.width ?? 296,
            maxHeight: panelBox?.maxHeight ?? 360,
            top: panelBox?.top,
            bottom: panelBox?.bottom,
          }}
          role="dialog"
          aria-label="Kalendari"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              className={navClass}
              aria-label="Muaji i kaluar"
              disabled={!canShiftMonth(-1)}
              onClick={() => shiftMonth(-1)}
            >
              <ChevronLeftIcon fontSize="small" />
            </button>
            <p className="m-0 text-sm font-bold text-ink capitalize">
              {formatMonthYearSq(viewYear, viewMonth)}
            </p>
            <button
              type="button"
              className={navClass}
              aria-label="Muaji tjetër"
              disabled={!canShiftMonth(1)}
              onClick={() => shiftMonth(1)}
            >
              <ChevronRightIcon fontSize="small" />
            </button>
          </div>

          <div className="mb-1.5 grid grid-cols-7 gap-0.5 text-center text-[0.6875rem] font-bold text-muted">
            {WEEKDAYS.map((d, i) => (
              <span key={`${d}-${i}`}>{d}</span>
            ))}
          </div>

          <div className="grid gap-0.5" role="grid" aria-label="Ditët">
            {Array.from({ length: CALENDAR_WEEKS }, (_, week) => (
              <div key={`week-${week}`} role="row" className="grid grid-cols-7 gap-0.5">
                {cells.slice(week * 7, week * 7 + 7).map((cell) => {
                  if (cell.day === null) {
                    return <span key={cell.key} role="gridcell" className="aspect-square" />;
                  }

                  const selected =
                    parsed !== null &&
                    parsed.year === viewYear &&
                    parsed.month === viewMonth &&
                    parsed.day === cell.day;

                  const isToday =
                    now.getFullYear() === viewYear &&
                    now.getMonth() + 1 === viewMonth &&
                    now.getDate() === cell.day;

                  const blocked = isOutOfRange(viewYear, viewMonth, cell.day);
                  const focused =
                    focusDay !== null &&
                    focusDay.year === viewYear &&
                    focusDay.month === viewMonth &&
                    focusDay.day === cell.day;

                  return (
                    <button
                      key={cell.key}
                      type="button"
                      role="gridcell"
                      data-date={dayKey(viewYear, viewMonth, cell.day)}
                      disabled={blocked}
                      tabIndex={blocked ? -1 : focused ? 0 : -1}
                      aria-disabled={blocked || undefined}
                      aria-label={formatWeekdayDateSq(viewYear, viewMonth, cell.day)}
                      aria-selected={selected}
                      aria-current={isToday ? "date" : undefined}
                      className={[
                        dayClass,
                        isToday
                          ? "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-accent)_55%,transparent)]"
                          : "",
                        selected ? "bg-accent text-on-accent" : "",
                        blocked
                          ? "cursor-not-allowed text-muted/40 hover:bg-transparent"
                          : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      onClick={() => commitDate(viewYear, viewMonth, cell.day!)}
                      onKeyDown={(event) => onDayKeyDown(event, cell.day!)}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          {variant === "card" && timeRow ? (
            <div className="mt-3 flex justify-center border-t border-line pt-3">
              {timeRow}
            </div>
          ) : null}
        </div>,
          document.body,
        )
        : null}
    </div>
  );
}

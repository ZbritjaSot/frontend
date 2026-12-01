"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import {
  fetchOpeningHours,
  openingHoursQueryKey,
  saveOpeningHours,
} from "@/features/business/hoursApi";
import { validationMessage } from "@/lib/api";
import {
  WEEKDAY_NAMES,
  dayMode,
  editableWeek,
  isOvernight,
  toPayload,
  weekErrors,
  withDayMode,
  type DayMode,
} from "@/lib/openingHours";
import { button, fieldError, input } from "@/lib/ui";
import type { OpeningHours, OpeningHoursDay } from "@/types";

const micro = "text-xs font-bold tracking-[0.08em] text-muted uppercase";

const MODE_LABELS: Record<DayMode, string> = {
  open: "Hapur",
  "all-day": "Gjithë ditën",
  closed: "Mbyllur",
};

/**
 * Weekly hours editor for one shop location.
 * `businessId` null edits the signed-in shop; an id is an admin editing that shop.
 */
export function OpeningHoursForm({ businessId }: { businessId: string | null }) {
  const queryKey = openingHoursQueryKey(businessId);
  const hours = useQuery({ queryKey, queryFn: () => fetchOpeningHours(businessId) });

  return (
    <section className="grid gap-3 border-t border-line px-5 py-4" aria-labelledby={`hours-${businessId ?? "me"}`}>
      <div>
        <p id={`hours-${businessId ?? "me"}`} className={`m-0 ${micro}`}>
          Orari i punës
        </p>
        <p className="m-0 mt-1 text-sm text-muted">
          Ora e Kosovës. Çdo lokacion ka orarin e vet. Dyqanet 24/7 shfaqen te faqja 24/7.
        </p>
      </div>
      {hours.isPending ? (
        <p className="m-0 text-sm text-muted">Duke ngarkuar orarin…</p>
      ) : hours.isError ? (
        <p className={fieldError} role="alert">
          Nuk mundëm ta ngarkojmë orarin.{" "}
          <button type="button" className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-ink underline" onClick={() => void hours.refetch()}>
            Provo përsëri
          </button>
        </p>
      ) : (
        // Keyed on the shop so switching shops (managers) reseeds the editor.
        <HoursEditor
          key={hours.data.business_id}
          initial={hours.data}
          businessId={businessId}
        />
      )}
    </section>
  );
}

function HoursEditor({ initial, businessId }: { initial: OpeningHours; businessId: string | null }) {
  const queryClient = useQueryClient();
  const [openAllHours, setOpenAllHours] = useState(initial.is_open_24_7);
  const [days, setDays] = useState<OpeningHoursDay[]>(() => editableWeek(initial.opening_hours));
  const [hasWeek, setHasWeek] = useState(initial.opening_hours.length === 7);
  const [saved, setSaved] = useState(false);
  const errors = openAllHours || !hasWeek ? {} : weekErrors(days);
  const invalid = Object.keys(errors).length > 0;

  const save = useMutation({
    mutationFn: () =>
      saveOpeningHours(businessId, {
        is_open_24_7: openAllHours,
        days: hasWeek ? toPayload(days) : [],
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(openingHoursQueryKey(businessId), data);
      setSaved(true);
    },
  });

  function update(weekday: number, change: (day: OpeningHoursDay) => OpeningHoursDay) {
    setSaved(false);
    setHasWeek(true);
    setDays((current) => current.map((day) => (day.weekday === weekday ? change(day) : day)));
  }

  function copyMondayToAll() {
    setSaved(false);
    setHasWeek(true);
    setDays((current) => {
      const monday = current.find((day) => day.weekday === 1);
      return monday ? current.map((day) => ({ ...monday, weekday: day.weekday })) : current;
    });
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (invalid) {
      return;
    }
    save.mutate();
  }

  const weekDisabled = openAllHours || save.isPending;

  return (
    <form className="grid gap-4" onSubmit={onSubmit} noValidate>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl border border-line bg-sunken px-4 py-3">
        <input
          type="checkbox"
          className="size-5 shrink-0 cursor-pointer accent-[var(--color-accent)]"
          checked={openAllHours}
          disabled={save.isPending}
          onChange={(event) => {
            setSaved(false);
            setOpenAllHours(event.target.checked);
          }}
        />
        <span className="grid">
          <span className="text-sm font-extrabold text-ink">Hapur 24/7</span>
          <span className="text-xs text-muted">
            Gjithë kohën, çdo ditë. Orari javor ruhet për kur ta çaktivizosh.
          </span>
        </span>
      </label>

      <fieldset
        disabled={weekDisabled}
        className={`m-0 grid gap-2 border-0 p-0 ${openAllHours ? "opacity-50" : ""}`}
        aria-describedby={!hasWeek ? `hours-unset-${businessId ?? "me"}` : undefined}
      >
        <legend className="sr-only">Orari javor</legend>
        {!hasWeek && !openAllHours ? (
          <p id={`hours-unset-${businessId ?? "me"}`} className="m-0 text-sm text-muted">
            Orari nuk është vendosur ende. Ndrysho një ditë për ta nisur.
          </p>
        ) : null}
        {days.map((day) => {
          const mode = dayMode(day);
          const error = errors[day.weekday];
          const name = WEEKDAY_NAMES[day.weekday];
          return (
            <div key={day.weekday} className="grid gap-1">
              <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[7rem_9rem_minmax(0,1fr)]">
                <span className="text-sm font-semibold text-ink">{name}</span>
                <select
                  aria-label={`${name}: statusi`}
                  className={input({ size: "sm" })}
                  value={mode}
                  onChange={(event) => update(day.weekday, (current) => withDayMode(current, event.target.value as DayMode))}
                >
                  {(Object.keys(MODE_LABELS) as DayMode[]).map((option) => (
                    <option key={option} value={option}>
                      {MODE_LABELS[option]}
                    </option>
                  ))}
                </select>
                {mode === "open" ? (
                  <div className="col-span-2 flex items-center gap-2 sm:col-span-1">
                    <input
                      type="time"
                      step={900}
                      aria-label={`${name}: hapet`}
                      aria-invalid={error ? true : undefined}
                      className={`${input({ size: "sm" })} max-w-[7.5rem]`}
                      value={day.opens_at ?? ""}
                      onChange={(event) => update(day.weekday, (current) => ({ ...current, opens_at: event.target.value || null }))}
                    />
                    <span aria-hidden className="text-muted">–</span>
                    <input
                      type="time"
                      step={900}
                      aria-label={`${name}: mbyllet`}
                      aria-invalid={error ? true : undefined}
                      className={`${input({ size: "sm" })} max-w-[7.5rem]`}
                      value={day.closes_at === "24:00" ? "00:00" : (day.closes_at ?? "")}
                      onChange={(event) => update(day.weekday, (current) => ({ ...current, closes_at: event.target.value || null }))}
                    />
                    {isOvernight(day) ? (
                      <span className="text-xs font-semibold text-muted">të nesërmen</span>
                    ) : null}
                  </div>
                ) : null}
              </div>
              {error ? (
                <p className={`${fieldError} text-xs`} role="alert">
                  {error}
                </p>
              ) : null}
            </div>
          );
        })}
      </fieldset>

      {save.isError ? (
        <p className={fieldError} role="alert">
          {validationMessage(save.error, "Nuk mundëm ta ruajmë orarin.")}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-end gap-3">
        {saved ? (
          <span className="text-sm font-semibold text-muted" role="status">
            U ruajt.
          </span>
        ) : null}
        {!openAllHours ? (
          <button
            type="button"
            className={button({ variant: "secondary" })}
            disabled={save.isPending}
            onClick={copyMondayToAll}
          >
            Kopjo të hënën te të gjitha
          </button>
        ) : null}
        <button
          className={button()}
          type="submit"
          disabled={save.isPending || invalid}
          aria-busy={save.isPending}
        >
          {save.isPending ? "Duke u ruajtur…" : "Ruaj orarin"}
        </button>
      </div>
    </form>
  );
}

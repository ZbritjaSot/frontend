"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { NavIcon } from "@/components/chrome/NavIcon";
import {
  fetchOpeningHours,
  openingHoursQueryKey,
  saveOpeningHours,
} from "@/features/business/hoursApi";
import { validationMessage } from "@/lib/api";
import {
  HOURS_PRESETS,
  WEEKDAY_NAMES,
  completeTime,
  dayMode,
  daySegments,
  defaultWeek,
  editableWeek,
  isOvernight,
  normalizeWeek,
  summarizeWeek,
  toPayload,
  typeTime,
  weekErrors,
  withDayMode,
} from "@/lib/openingHours";
import { button, fieldError } from "@/lib/ui";
import type { OpeningHours, OpeningHoursDay } from "@/types";

const micro = "text-xs font-bold tracking-[0.08em] text-muted uppercase";
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

/**
 * Weekly hours editor for one shop location, shown in its own "Orari" tab.
 * `businessId` null edits the signed-in shop; an id is an admin editing that shop.
 */
export function OpeningHoursForm({ businessId }: { businessId: string | null }) {
  const queryKey = openingHoursQueryKey(businessId);
  const hours = useQuery({ queryKey, queryFn: () => fetchOpeningHours(businessId) });

  return (
    <section className="grid gap-5 py-5" aria-labelledby={`hours-${businessId ?? "me"}`}>
      <div>
        <h2 id={`hours-${businessId ?? "me"}`} className="m-0 text-lg font-extrabold tracking-tight">
          Orari i punës
        </h2>
        <p className="m-0 mt-1 max-w-xl text-sm text-muted">
          Ora e Kosovës. Çdo lokacion ka orarin e vet. Klientët e shohin te faqja e dyqanit, dhe dyqanet 24/7 dalin
          te faqja 24/7.
        </p>
      </div>
      {hours.isPending ? (
        <div aria-busy="true" className="grid gap-3">
          <div className="h-20 animate-pulse rounded-2xl bg-sunken" />
          <div className="h-64 animate-pulse rounded-2xl bg-sunken" />
        </div>
      ) : hours.isError ? (
        <p className={fieldError} role="alert">
          Nuk mundëm ta ngarkojmë orarin.{" "}
          <button type="button" className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-ink underline" onClick={() => void hours.refetch()}>
            Provo përsëri
          </button>
        </p>
      ) : (
        // Keyed on the shop so switching shops (managers) reseeds the editor.
        <HoursEditor key={hours.data.business_id} initial={hours.data} businessId={businessId} />
      )}
    </section>
  );
}

type Draft = { openAllHours: boolean; hasWeek: boolean; days: OpeningHoursDay[] };

function draftFrom(hours: OpeningHours): Draft {
  return {
    openAllHours: hours.is_open_24_7,
    hasWeek: hours.opening_hours.length === 7,
    days: normalizeWeek(editableWeek(hours.opening_hours)),
  };
}

/** Half-typed times ("8:", "8:3") count as their completed value everywhere but the field itself. */
function completed(days: OpeningHoursDay[]): OpeningHoursDay[] {
  return days.map((day) => ({
    ...day,
    opens_at: day.opens_at ? completeTime(day.opens_at) || null : null,
    closes_at: day.closes_at ? completeTime(day.closes_at) || null : null,
  }));
}

function snapshot(draft: Draft): string {
  return JSON.stringify({ a: draft.openAllHours, d: draft.hasWeek ? toPayload(completed(draft.days)) : [] });
}

function HoursEditor({ initial, businessId }: { initial: OpeningHours; businessId: string | null }) {
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState<Draft>(() => draftFrom(initial));
  const [draft, setDraft] = useState<Draft>(saved);
  const [justSaved, setJustSaved] = useState(false);
  const dirty = snapshot(draft) !== snapshot(saved);
  const errors = draft.openAllHours || !draft.hasWeek ? {} : weekErrors(completed(draft.days));
  const invalid = Object.keys(errors).length > 0;

  useEffect(() => {
    if (!justSaved) {
      return;
    }
    const timer = window.setTimeout(() => setJustSaved(false), 2500);
    return () => window.clearTimeout(timer);
  }, [justSaved]);

  const save = useMutation({
    mutationFn: () =>
      saveOpeningHours(businessId, {
        is_open_24_7: draft.openAllHours,
        days: draft.hasWeek ? toPayload(completed(draft.days)) : [],
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(openingHoursQueryKey(businessId), data);
      const next = draftFrom(data);
      setSaved(next);
      setDraft(next);
      setJustSaved(true);
    },
  });

  function change(next: Partial<Draft>) {
    setJustSaved(false);
    setDraft((current) => ({ ...current, ...next }));
  }

  function updateDay(weekday: number, edit: (day: OpeningHoursDay) => OpeningHoursDay) {
    change({ hasWeek: true, days: draft.days.map((day) => (day.weekday === weekday ? edit(day) : day)) });
  }

  function copyToAll(source: OpeningHoursDay) {
    change({ hasWeek: true, days: draft.days.map((day) => ({ ...source, weekday: day.weekday })) });
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!invalid && dirty) {
      save.mutate();
    }
  }

  return (
    <form className="grid gap-4" onSubmit={onSubmit} noValidate>
      <AllHoursCard on={draft.openAllHours} disabled={save.isPending} onToggle={(on) => change({ openAllHours: on })} />

      {draft.openAllHours ? (
        <p className="m-0 rounded-2xl border border-dashed border-line px-4 py-3 text-sm text-muted">
          Orari javor ruhet. Kur ta çaktivizosh 24/7, rikthehet ashtu siç ishte.
        </p>
      ) : !draft.hasWeek ? (
        <div className="grid justify-items-start gap-4 rounded-2xl border border-line bg-elevated p-5 dark:border-white/10 dark:bg-[#1a2420]">
          <div>
            <p className="m-0 font-extrabold">Ende pa orar</p>
            <p className="m-0 mt-1 text-sm text-muted">Zgjidh një model për t’u nisur shpejt, pastaj ndrysho çfarë të duhet.</p>
          </div>
          <Presets onPick={(days) => change({ hasWeek: true, days })} />
          <button type="button" className={button({ variant: "secondary" })} onClick={() => change({ hasWeek: true, days: defaultWeek() })}>
            Vendos orarin vetë
          </button>
        </div>
      ) : (
        <div className="grid gap-4 rounded-2xl border border-line bg-elevated p-4 sm:p-5 dark:border-white/10 dark:bg-[#1a2420]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className={`m-0 ${micro}`}>Si e shohin klientët</p>
              <p className="m-0 mt-1 text-sm font-semibold" data-testid="hours-summary">
                {summarizeWeek(completed(draft.days)).join(" · ")}
              </p>
            </div>
            <Presets compact onPick={(days) => change({ days })} />
          </div>

          <Ruler />
          <ul className="m-0 grid list-none gap-1 p-0">
            {draft.days.map((day) => (
              <DayRow
                key={day.weekday}
                day={day}
                week={completed(draft.days)}
                error={errors[day.weekday]}
                disabled={save.isPending}
                onChange={(edit) => updateDay(day.weekday, edit)}
                onCopy={() => copyToAll(day)}
              />
            ))}
          </ul>
        </div>
      )}

      {save.isError ? (
        <p className={fieldError} role="alert">
          {validationMessage(save.error, "Nuk mundëm ta ruajmë orarin.")}
        </p>
      ) : null}

      <div aria-live="polite">
        {dirty ? (
          <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-elevated/95 px-4 py-3 shadow-[0_10px_28px_var(--color-shadow)] backdrop-blur dark:border-white/10 dark:bg-[#1a2420]/95">
            <span className="text-sm font-semibold">
              {invalid ? "Rregullo orët e shënuara." : "Ke ndryshime të paruajtura."}
            </span>
            <span className="flex gap-2">
              <button
                type="button"
                className={button({ variant: "secondary" })}
                disabled={save.isPending}
                onClick={() => setDraft(saved)}
              >
                Anulo
              </button>
              <button className={button()} type="submit" disabled={save.isPending || invalid} aria-busy={save.isPending}>
                {save.isPending ? "Duke u ruajtur…" : "Ruaj orarin"}
              </button>
            </span>
          </div>
        ) : justSaved ? (
          <p className="m-0 flex items-center gap-2 text-sm font-semibold" role="status">
            <NavIcon name="check-circle" size={18} className="text-accent-fg" />
            Orari u ruajt.
          </p>
        ) : null}
      </div>
    </form>
  );
}

function AllHoursCard({ on, disabled, onToggle }: { on: boolean; disabled: boolean; onToggle: (on: boolean) => void }) {
  return (
    <div
      className={`flex items-center gap-4 rounded-2xl border p-4 transition-colors sm:p-5 ${
        on ? "border-accent bg-accent/15" : "border-line bg-elevated dark:border-white/10 dark:bg-[#1a2420]"
      }`}
    >
      <span
        aria-hidden
        className={`grid size-12 shrink-0 place-items-center rounded-2xl ${on ? "bg-accent text-charcoal" : "bg-sunken text-muted"}`}
      >
        <NavIcon name="clock" size={24} />
      </span>
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span id="hours-24-7-label" className="text-base font-extrabold">
          Hapur 24/7
        </span>
        <span className="text-sm text-muted">
          {on ? "Dyqani shfaqet te faqja 24/7, si i hapur gjithë kohën." : "Aktivizoje nëse dyqani nuk mbyllet kurrë."}
        </span>
      </span>
      <Switch checked={on} disabled={disabled} labelledBy="hours-24-7-label" onChange={onToggle} large />
    </div>
  );
}

export function Switch({
  checked,
  disabled = false,
  onChange,
  labelledBy,
  label,
  large = false,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
  labelledBy?: string;
  label?: string;
  large?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing} ${
        large ? "h-8 w-14" : "h-7 w-12"
      } ${checked ? "bg-accent" : "bg-slate/35 dark:bg-white/20"}`}
    >
      <span
        aria-hidden
        className={`block rounded-full bg-white shadow-sm transition-transform duration-200 motion-reduce:transition-none ${
          large ? "size-7" : "size-6"
        } ${checked ? (large ? "translate-x-6" : "translate-x-5") : "translate-x-0"}`}
      />
    </button>
  );
}

function Presets({ onPick, compact = false }: { onPick: (days: OpeningHoursDay[]) => void; compact?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Modele të shpejta">
      {compact ? <span className={`${micro} mr-1`}>Modele</span> : null}
      {HOURS_PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => onPick(preset.week())}
          className={`inline-flex min-h-9 cursor-pointer items-center rounded-full border border-line bg-canvas px-3 text-xs font-bold text-ink hover:border-accent hover:bg-accent/15 dark:border-white/10 ${focusRing}`}
        >
          {preset.label}
        </button>
      ))}
    </div>
  );
}

const DAY_GRID =
  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 md:grid-cols-[6.5rem_3.25rem_20rem_minmax(0,1fr)_2.75rem]";

/** Hour marks above the timeline column (desktop). */
function Ruler() {
  return (
    <div className={`${DAY_GRID} hidden md:grid`} aria-hidden>
      <span />
      <span />
      <span />
      <span className="flex justify-between px-0.5 text-[0.65rem] font-semibold text-muted tabular-nums">
        <span>00</span>
        <span>06</span>
        <span>12</span>
        <span>18</span>
        <span>24</span>
      </span>
      <span />
    </div>
  );
}

function DayRow({
  day,
  week,
  error,
  disabled,
  onChange,
  onCopy,
}: {
  day: OpeningHoursDay;
  week: OpeningHoursDay[];
  error?: string;
  disabled: boolean;
  onChange: (edit: (day: OpeningHoursDay) => OpeningHoursDay) => void;
  onCopy: () => void;
}) {
  const mode = dayMode(day);
  const name = WEEKDAY_NAMES[day.weekday];
  const open = mode !== "closed";

  return (
    <li className="rounded-xl px-2 py-2.5 hover:bg-hover/60" data-testid={`hours-day-${day.weekday}`}>
      <div className={DAY_GRID}>
        <span className="flex items-center gap-3 md:contents">
          <span className={`w-24 text-sm font-bold md:w-auto ${open ? "text-ink" : "text-muted"}`}>{name}</span>
          <span className="md:order-none">
            <Switch
              checked={open}
              disabled={disabled}
              label={`${name}: ${open ? "hapur" : "mbyllur"}`}
              onChange={(next) => onChange((current) => withDayMode(current, next ? "open" : "closed"))}
            />
          </span>
        </span>

        <span className="flex justify-end md:order-last">
          <button
            type="button"
            disabled={disabled}
            onClick={onCopy}
            title="Apliko këtë orar në të gjitha ditët"
            aria-label={`Kopjo orarin e ${name} në të gjitha ditët`.replace("e E ", "e ")}
            className={`inline-flex size-10 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-muted hover:bg-hover hover:text-ink disabled:opacity-60 ${focusRing}`}
          >
            <NavIcon name="collections" size={18} />
          </button>
        </span>

        <span className="col-span-2 flex min-h-10 flex-wrap items-center gap-2 md:col-span-1">
          {mode === "closed" ? (
            <span className="text-sm font-semibold text-muted">Mbyllur</span>
          ) : mode === "all-day" ? (
            <>
              <span className="text-sm font-semibold">Gjithë ditën</span>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange((current) => withDayMode(current, "open"))}
                className={`cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-muted underline ${focusRing}`}
              >
                Vendos orë
              </button>
            </>
          ) : (
            <>
              <TimeField
                label={`${name}: hapet`}
                value={day.opens_at}
                invalid={Boolean(error)}
                disabled={disabled}
                onChange={(value) => onChange((current) => ({ ...current, opens_at: value }))}
              />
              <span aria-hidden className="text-muted">
                –
              </span>
              <TimeField
                label={`${name}: mbyllet`}
                value={day.closes_at}
                invalid={Boolean(error)}
                disabled={disabled}
                onChange={(value) => onChange((current) => ({ ...current, closes_at: value }))}
              />
              {isOvernight(completed([day])[0]!) ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-charcoal px-2 py-0.5 text-[0.68rem] font-bold text-white dark:bg-white/15">
                  <NavIcon name="moon" size={12} />
                  të nesërmen
                </span>
              ) : (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange((current) => withDayMode(current, "all-day"))}
                  className={`cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-muted underline ${focusRing}`}
                >
                  Gjithë ditën
                </button>
              )}
            </>
          )}
        </span>

        <span className="col-span-2 md:col-span-1">
          <Timeline segments={daySegments(week, day.weekday)} />
        </span>
      </div>
      {error ? (
        <p className={`${fieldError} mt-1 text-xs`} role="alert">
          {error}
        </p>
      ) : null}
    </li>
  );
}

/**
 * Time typed as numbers: the colon appears by itself ("0830" → "08:30"), and the
 * time is completed when the field is left ("8" → "08:00"). 24:00 = midnight.
 */
function TimeField({
  label,
  value,
  invalid,
  disabled,
  onChange,
}: {
  label: string;
  value: string | null;
  invalid: boolean;
  disabled: boolean;
  onChange: (value: string | null) => void;
}) {
  const text = value ?? "";
  return (
    <input
      type="text"
      inputMode="numeric"
      autoComplete="off"
      placeholder="00:00"
      maxLength={5}
      aria-label={label}
      aria-invalid={invalid || undefined}
      disabled={disabled}
      value={text}
      onFocus={(event) => event.target.select()}
      onChange={(event) => onChange(typeTime(event.target.value, text) || null)}
      onBlur={() => onChange(completeTime(text) || null)}
      className={`h-10 w-[4.75rem] rounded-lg border border-line bg-canvas px-2 text-center text-base font-bold tabular-nums text-ink placeholder:text-muted/50 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-danger dark:border-white/10 ${focusRing}`}
    />
  );
}

/** A 24-hour bar: today's hours solid, last night's overnight shift striped. */
function Timeline({ segments }: { segments: ReturnType<typeof daySegments> }) {
  return (
    <span aria-hidden className="relative block h-3 overflow-hidden rounded-full bg-sunken dark:bg-white/[0.06]">
      {[0.25, 0.5, 0.75].map((mark) => (
        <span key={mark} className="absolute top-0 bottom-0 w-px bg-line dark:bg-white/10" style={{ left: `${mark * 100}%` }} />
      ))}
      {segments.map((segment) => (
        <span
          key={`${segment.spill}-${segment.start}`}
          data-testid={segment.spill ? "timeline-spill" : "timeline-open"}
          className={`absolute top-0 bottom-0 rounded-full ${
            segment.spill
              ? "bg-[repeating-linear-gradient(135deg,var(--color-accent)_0_4px,transparent_4px_8px)] opacity-70"
              : "bg-accent"
          }`}
          style={{ left: `${segment.start * 100}%`, width: `${Math.max(segment.end - segment.start, 0.01) * 100}%` }}
        />
      ))}
    </span>
  );
}

"use client";

import { AdminAnalyticsSkeleton } from "@/features/admin/adminSkeletons";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AnalyticsPeriod, PlatformAnalytics } from "@/features/admin/analyticsApi";
import { useAdminAnalytics } from "@/hooks/useAdminAnalytics";
import { VisibilityOffOutlinedIcon, VisibilityOutlinedIcon } from "@/components/ui/icons";
import { formatEurFromCents } from "@/lib/format";

export const PERIODS: { days: AnalyticsPeriod; label: string }[] = [
  { days: 7, label: "7 ditë" },
  { days: 30, label: "30 ditë" },
  { days: 90, label: "90 ditë" },
];

const MONTHS_SQ = ["Jan", "Shk", "Mar", "Pri", "Maj", "Qer", "Kor", "Gus", "Sht", "Tet", "Nën", "Dhj"] as const;

const nf = new Intl.NumberFormat("sq-AL");

const axisTick = { fill: "var(--color-text-muted)", fontSize: 12 } as const;

const tooltipStyle = {
  background: "var(--color-bg-elevated)",
  border: "1px solid var(--color-border)",
  borderRadius: 8,
  fontSize: 13,
} as const;

const panel = "min-w-0 rounded-lg border border-line bg-elevated p-4";
const eyebrow = "m-0 text-xs font-bold tracking-[0.08em] text-muted uppercase";

function change(current: number, previous: number): { text: string; up: boolean | null } {
  if (previous === 0) {
    return current === 0 ? { text: "pa ndryshim", up: null } : { text: "e re", up: true };
  }
  const pct = Math.round(((current - previous) / previous) * 100);
  if (pct === 0) {
    return { text: "pa ndryshim", up: null };
  }
  const shown = pct > 999 ? "mbi +999%" : `${pct > 0 ? "+" : ""}${pct}%`;
  return { text: `${shown}`, up: pct > 0 };
}

function Delta({ text, up }: { text: string; up: boolean | null }) {
  const tone =
    up === true
      ? "bg-accent/15 text-accent-fg"
      : up === false
        ? "bg-danger-soft/25 text-danger"
        : "bg-sunken text-muted";
  const arrow = up === true ? "▲ " : up === false ? "▼ " : "";
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${tone}`}>
      {arrow}
      {text}
    </span>
  );
}

function Stat({
  label,
  value,
  note,
  delta,
  revealed = true,
}: {
  label: string;
  value: string;
  note?: string;
  delta?: { text: string; up: boolean | null };
  /** Private figures are not rendered at all until revealed. */
  revealed?: boolean;
}) {
  if (!revealed) {
    return null;
  }
  return (
    <div className={`${panel} reveal-blur flex flex-col justify-center gap-2`}>
      <p className={eyebrow}>{label}</p>
      <p className="m-0 text-3xl leading-none font-bold tracking-[-0.04em] text-ink tabular-nums">{value}</p>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {delta ? <Delta {...delta} /> : null}
        {note ? <span className="text-sm text-muted">{note}</span> : null}
      </div>
    </div>
  );
}

function Panel({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className={panel}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="m-0 text-base font-bold text-ink">{title}</h2>
        {aside ? <span className="text-sm whitespace-nowrap text-muted">{aside}</span> : null}
      </div>
      {children}
    </section>
  );
}

function shortDate(iso: string): string {
  const [, month, day] = iso.split("-");
  return `${Number(day)} ${MONTHS_SQ[Number(month) - 1] ?? ""}`;
}

function monthLabel(key: string): string {
  const [, month] = key.split("-");
  return MONTHS_SQ[Number(month) - 1] ?? key;
}

/** Eye button that shows or hides the money and subscription figures. */
export function RevealToggle({ revealed, onToggle }: { revealed: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={revealed}
      onClick={onToggle}
      className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-line bg-sunken px-3.5 text-sm font-semibold text-ink hover:border-accent/60"
    >
      {revealed ? <VisibilityOutlinedIcon fontSize="small" /> : <VisibilityOffOutlinedIcon fontSize="small" />}
      {revealed ? "Fshih shifrat" : "Shfaq shifrat"}
    </button>
  );
}

export function PeriodSwitch({
  value,
  onChange,
}: {
  value: AnalyticsPeriod;
  onChange: (days: AnalyticsPeriod) => void;
}) {
  return (
    <div role="group" aria-label="Periudha" className="flex gap-1 rounded-xl border border-line bg-sunken p-1">
      {PERIODS.map((period) => (
        <button
          key={period.days}
          type="button"
          aria-pressed={value === period.days}
          onClick={() => onChange(period.days)}
          className={`min-h-9 cursor-pointer rounded-lg border-0 px-3.5 text-sm font-semibold ${
            value === period.days ? "bg-accent text-on-accent" : "bg-transparent text-muted hover:text-ink"
          }`}
        >
          {period.label}
        </button>
      ))}
    </div>
  );
}

export function AdminAnalytics({ days, revealed }: { days: AnalyticsPeriod; revealed: boolean }) {
  const query = useAdminAnalytics(days);
  const data = query.data;

  return (
    <section aria-label="Analitika" className="mb-8">
      {query.isLoading && !data ? <AdminAnalyticsSkeleton /> : null}
      {query.isError && !data ? (
        <p className="m-0 text-sm font-semibold text-danger">Analitika nuk u ngarkua. Provo përsëri.</p>
      ) : null}
      {data ? <AnalyticsBody data={data} revealed={revealed} /> : null}
    </section>
  );
}

function AnalyticsBody({ data, revealed }: { data: PlatformAnalytics; revealed: boolean }) {
  const views = change(data.views.total, data.views.previous);
  const revenue = change(data.revenue.period, data.revenue.previous);
  const newShops = change(data.shops.new_in_period, data.shops.new_in_previous);
  const maxCity = Math.max(1, ...data.cities.map((c) => c.shops));
  const maxShopViews = Math.max(1, ...data.top_shops.map((s) => s.views));

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <section className={`${panel} h-full`}>
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className={eyebrow}>Hapje të ofertave</p>
                <p className="m-0 mt-2 text-4xl leading-none font-bold tracking-[-0.04em] text-ink tabular-nums">
                  {nf.format(data.views.total)}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Delta {...views} />
                <span className="text-xs text-muted">kundrejt {data.period_days} ditëve para</span>
              </div>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.views.series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="admin-views-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-accent)" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="var(--color-accent)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 6" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={shortDate}
                    minTickGap={32}
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    width={40}
                    domain={[0, (max: number) => Math.max(max, 1)]}
                    tick={axisTick}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelFormatter={(label) => shortDate(String(label))}
                    formatter={(value) => [nf.format(Number(value)), "Hapje"]}
                  />
                  <Area
                    type="linear"
                    dataKey="views"
                    stroke="var(--color-accent)"
                    strokeWidth={2.5}
                    fill="url(#admin-views-fill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        <div className={`grid gap-4 ${revealed ? "sm:grid-cols-3 lg:grid-cols-1" : ""}`}>
          <Stat
            label="Të ardhura nga abonimet"
            value={formatEurFromCents(data.revenue.period)}
            delta={revenue}
            revealed={revealed}
          />
          <Stat
            label="Biznese aktive"
            value={nf.format(data.shops.active)}
            note={`${data.shops.new_in_period} të reja · ${data.shops.branches} degë`}
            delta={newShops}
          />
          {revealed ? null : (
            <Stat
              label="Fletushka aktive"
              value={nf.format(data.content.live_flyers)}
              note={`${nf.format(data.content.live_offers)} produkte në ofertë`}
            />
          )}
          <Stat
            label="Abonime aktive"
            value={`${nf.format(data.shops.paying)} / ${nf.format(data.shops.active)}`}
            note={
              data.shops.ending_soon > 0
                ? `${data.shops.ending_soon} skadojnë brenda 7 ditëve`
                : "Asnjë nuk skadon së shpejti"
            }
            revealed={revealed}
          />
        </div>
      </div>

      <div className={`grid gap-4 ${revealed ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
        <Panel title="Dyqanet më të parë" aside={`${data.period_days} ditët e fundit`}>
          {data.top_shops.length === 0 ? (
            <p className="m-0 text-sm text-muted">Ende nuk ka hapje në këtë periudhë.</p>
          ) : (
            <ol className="m-0 grid list-none gap-3 p-0">
              {data.top_shops.map((shop, index) => (
                <li key={shop.id}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <Link
                      href={`/admin/businesses/${shop.id}`}
                      className="min-w-0 truncate font-semibold text-ink no-underline hover:text-accent"
                    >
                      <span className="mr-2 text-muted tabular-nums">{index + 1}</span>
                      {shop.name}
                    </Link>
                    <span className="shrink-0 text-muted tabular-nums">{nf.format(shop.views)} hapje</span>
                  </div>
                  <Bar100 ratio={shop.views / maxShopViews} />
                </li>
              ))}
            </ol>
          )}
        </Panel>

        {revealed ? (
          <div className="reveal-blur min-w-0">
            <Panel title="Të ardhurat sipas muajit" aside="6 muajt e fundit">
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.revenue.months.map((m) => ({ ...m, euros: m.total / 100 }))}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 6" />
                    <XAxis
                      dataKey="month"
                      tickFormatter={monthLabel}
                      tick={axisTick}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis width={44} tick={axisTick} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      cursor={{ fill: "var(--color-bg-muted)" }}
                      labelFormatter={(label) => monthLabel(String(label))}
                      formatter={(value) => [formatEurFromCents(Number(value) * 100), "Të ardhura"]}
                    />
                    <Bar dataKey="euros" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>
          </div>
        ) : null}

        <Panel title="Përmbajtja live">
          <dl className="m-0 grid gap-3">
            <Metric label="Fletushka aktive" value={nf.format(data.content.live_flyers)} />
            <Metric label="Produkte në ofertë" value={nf.format(data.content.live_offers)} />
            <Metric label="Zbritja mesatare" value={`${data.content.avg_discount}%`} />
          </dl>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Audienca">
          <dl className="m-0 grid gap-3">
            <Metric
              label="Abonentë të buletinit"
              value={nf.format(data.audience.newsletter)}
              hint={data.audience.newsletter_new > 0 ? `+${data.audience.newsletter_new}` : undefined}
            />
            <Metric label="Instalime të aplikacionit" value={nf.format(data.audience.app_installs)} />
            <Metric label="Aktivë në periudhë" value={nf.format(data.audience.app_active)} />
            <Metric label="Njoftime të lejuara" value={nf.format(data.audience.push_enabled)} />
          </dl>
        </Panel>

        <Panel title="Bizneset sipas qytetit">
          {data.cities.length === 0 ? (
            <p className="m-0 text-sm text-muted">Ende nuk ka biznese me qytet.</p>
          ) : (
            <ul className="m-0 grid list-none gap-3 p-0">
              {data.cities.map((row) => (
                <li key={row.city}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-semibold text-ink">{row.city}</span>
                    <span className="text-muted tabular-nums">{row.shops}</span>
                  </div>
                  <Bar100 ratio={row.shops / maxCity} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

function Metric({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line pb-2 last:border-b-0 last:pb-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="m-0 text-base font-bold text-ink tabular-nums">
        {value}
        {hint ? <span className="ml-2 text-xs font-semibold text-accent-fg">{hint}</span> : null}
      </dd>
    </div>
  );
}

function Bar100({ ratio }: { ratio: number }) {
  return (
    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sunken" aria-hidden="true">
      <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(4, Math.round(ratio * 100))}%` }} />
    </div>
  );
}

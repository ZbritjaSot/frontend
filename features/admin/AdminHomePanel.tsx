"use client";

import Link from "next/link";
import { useState } from "react";
import { Spinner } from "@/components/ui/Spinner";
import { CheckCircleOutlinedIcon, ChevronRightIcon } from "@/components/ui/icons";
import { AdminAnalytics, PeriodSwitch, RevealToggle } from "@/features/admin/AdminAnalytics";
import { AdminPendingBranches } from "@/features/admin/AdminPendingBranches";
import type { AnalyticsPeriod } from "@/features/admin/analyticsApi";
import { latestExpiredSubscriptions } from "@/features/admin/expiredSubscriptions";
import {
  usePendingBranches,
  usePendingBusinessLocations,
} from "@/hooks/useAdminBusinesses";
import { usePendingOffers } from "@/hooks/useAdminOffers";
import { useAdminSubscriptions } from "@/hooks/useAdminSubscriptions";
import { pageTitle, panelLead } from "@/lib/ui";

type Tone = "pending" | "danger";

const badgeTone: Record<Tone | "idle", string> = {
  pending: "bg-pending text-charcoal",
  danger: "bg-danger-soft text-charcoal",
  idle: "bg-sunken text-muted",
};

function AttentionCard({
  href,
  value,
  label,
  detail,
  tone,
}: {
  href: string;
  value: number;
  label: string;
  detail: string;
  tone: Tone;
}) {
  const active = value > 0;
  return (
    <Link
      href={href}
      className={`group flex min-w-0 items-center gap-3 rounded-xl border bg-elevated p-3.5 no-underline transition-colors hover:border-accent/60 ${
        active ? "border-line" : "border-line opacity-80 hover:opacity-100"
      }`}
    >
      <span
        className={`grid size-12 shrink-0 place-items-center rounded-lg text-xl font-bold tabular-nums ${
          badgeTone[active ? tone : "idle"]
        }`}
      >
        {value}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-ink">{label}</span>
        <span className="block truncate text-sm text-muted">{detail}</span>
      </span>
      <ChevronRightIcon fontSize="small" className="shrink-0 text-muted group-hover:text-accent" />
    </Link>
  );
}

const WEEKDAYS_SQ = ["E diel", "E hënë", "E martë", "E mërkurë", "E enjte", "E premte", "E shtunë"] as const;
const MONTHS_SQ = [
  "janar",
  "shkurt",
  "mars",
  "prill",
  "maj",
  "qershor",
  "korrik",
  "gusht",
  "shtator",
  "tetor",
  "nëntor",
  "dhjetor",
] as const;

function todayLabel(): string {
  const now = new Date();
  return `${WEEKDAYS_SQ[now.getDay()]}, ${now.getDate()} ${MONTHS_SQ[now.getMonth()]} ${now.getFullYear()}`;
}

export function AdminHomePanel() {
  const [days, setDays] = useState<AnalyticsPeriod>(30);
  const [revealed, setRevealed] = useState(false);
  const pending = usePendingOffers(1);
  const addresses = usePendingBusinessLocations(1, 1);
  const branches = usePendingBranches(1, 1);
  const subscriptions = useAdminSubscriptions();

  if (
    pending.isLoading ||
    addresses.isLoading ||
    branches.isLoading ||
    subscriptions.isLoading
  ) {
    return (
      <div>
        <h1 className={pageTitle}>Paneli</h1>
        <Spinner label="Duke ngarkuar panelin" />
      </div>
    );
  }

  const pendingTotal = pending.data?.meta?.total ?? pending.data?.data?.length ?? 0;
  const addressTotal = addresses.data?.meta?.total ?? addresses.data?.data?.length ?? 0;
  const branchTotal = branches.data?.meta?.total ?? branches.data?.data?.length ?? 0;
  const expired = latestExpiredSubscriptions(subscriptions.data?.data ?? []).length;
  const openTasks = pendingTotal + addressTotal + branchTotal + expired;

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={`${pageTitle} mb-1!`}>Paneli</h1>
          <p className={panelLead}>{todayLabel()}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <RevealToggle revealed={revealed} onToggle={() => setRevealed((value) => !value)} />
          <PeriodSwitch value={days} onChange={setDays} />
        </div>
      </header>

      <section aria-label="Kërkon vëmendje" className="mb-6">
        <div className="mb-3 flex items-center gap-3">
          <h2 className="m-0 text-xs font-bold tracking-[0.08em] text-muted uppercase">Kërkon vëmendje</h2>
          {openTasks === 0 ? (
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-fg">
              <CheckCircleOutlinedIcon fontSize="small" />
              Gjithçka në rregull
            </span>
          ) : null}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
          <AttentionCard
            href="/admin/offers"
            value={pendingTotal}
            label="Fletushka në pritje"
            detail="Nga dyqani ose menaxheri"
            tone="pending"
          />
          <AttentionCard
            href="/admin/businesses?scope=address"
            value={addressTotal}
            label="Adresa në pritje"
            detail="Ndryshime që presin vendim"
            tone="pending"
          />
          <AttentionCard
            href="/admin/businesses?scope=branches"
            value={branchTotal}
            label="Degë në pritje"
            detail="Lokacione të reja"
            tone="pending"
          />
          <AttentionCard
            href="/admin/subscriptions"
            value={expired}
            label="Abonime të skaduara"
            detail="Dyqane pa periudhë aktive"
            tone="danger"
          />
        </div>
      </section>

      <AdminAnalytics days={days} revealed={revealed} />
      <AdminPendingBranches />
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminLiveOffers } from "@/features/admin/AdminLiveOffers";
import { AdminPendingOffers } from "@/features/admin/AdminPendingOffers";
import {
  OfferStatusFilters,
  type OfferListStatus,
} from "@/components/ui/OfferStatusFilters";
import { useMe } from "@/hooks/useAuth";
import { isEmployeeUser } from "@/lib/permissions";
import { pageTitle } from "@/lib/ui";

type AdminOfferView = OfferListStatus | "hidden";

const ADMIN_FILTERS: readonly (readonly [AdminOfferView, string])[] = [
  ["", "Të gjitha"],
  ["pending", "Në pritje"],
  ["approved", "Aktive"],
  ["hidden", "Fshehur"],
];

export function AdminOffersBoard() {
  const router = useRouter();
  const params = useSearchParams();
  const { data: me } = useMe();
  const isEmployee = isEmployeeUser(me);
  const filters = isEmployee ? ADMIN_FILTERS.filter(([key]) => key !== "hidden") : ADMIN_FILTERS;
  const requested = params.get("status");
  const view: AdminOfferView =
    requested === "all"
      ? ""
      : requested === "hidden" && !isEmployee
        ? "hidden"
        : requested === "approved" || params.get("view") === "aktive"
          ? "approved"
          : "pending";

  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = query.trim();
      setQ((current) => {
        if (current !== next) {
          setPage(1);
        }
        return next;
      });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  function setView(next: AdminOfferView) {
    setPage(1);
    setQuery("");
    setQ("");
    router.replace(
      next === ""
        ? "/admin/offers?status=all"
        : next === "approved" || next === "hidden"
          ? `/admin/offers?status=${next}`
          : "/admin/offers",
    );
  }

  return (
    <>
      <h1 className={pageTitle}>Ofertat</h1>
      <OfferStatusFilters value={view} onChange={setView} options={filters} />
      {view === "pending" ? (
        <AdminPendingOffers
          query={query}
          onQueryChange={setQuery}
          q={q}
          page={page}
          onPageChange={setPage}
        />
      ) : (
        <AdminLiveOffers
          query={query}
          onQueryChange={setQuery}
          q={q}
          page={page}
          onPageChange={setPage}
          scope={view === "approved" ? "approved" : view === "hidden" ? "hidden" : "all"}
        />
      )}
    </>
  );
}

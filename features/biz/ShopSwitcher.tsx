"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useId, useSyncExternalStore, type ReactNode } from "react";
import { SelectField } from "@/components/ui/SelectField";
import { DashboardPageSkeleton } from "@/features/biz/dashboardSkeletons";
import { fetchBizShops } from "@/features/branches/api";
import {
  clearActingShopId,
  readActingShopId,
  subscribeActingShop,
  writeActingShopId,
} from "@/features/biz/actingShop";
import type { CompanyShop } from "@/types";

const labelClass = "m-0 text-[0.6875rem] font-bold tracking-[0.08em] text-muted uppercase";
export const managerShopsQueryKey = ["biz", "shops"] as const;

function shopLabel(shop: CompanyShop): string {
  const place = shop.city || shop.village;
  return place ? `${shop.name} · ${place}` : shop.name;
}

function useStoredShopId(): string | null {
  return useSyncExternalStore(subscribeActingShop, readActingShopId, () => null);
}

/** Pure view. It only ever offers ids from `shops`, the list the server returned. */
export function ActingShopView({
  shops,
  selectedId,
  onSelect,
}: {
  shops: CompanyShop[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const selectId = useId();
  const current = shops.find((shop) => shop.id === selectedId) ?? null;

  if (shops.length === 0) {
    return <p className="m-0 text-xs text-muted">Nuk ke lokacione të caktuara.</p>;
  }

  if (shops.length === 1) {
    return (
      <div className="flex min-w-0 flex-col gap-1">
        <p className={labelClass}>Lokacioni</p>
        <p className="m-0 truncate text-sm font-semibold text-ink">{shopLabel(shops[0])}</p>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={selectId} className={labelClass}>
        Lokacioni aktiv
      </label>
      <SelectField
        id={selectId}
        value={current?.id ?? ""}
        onChange={onSelect}
        options={shops.map((shop) => ({ value: shop.id, label: shopLabel(shop) }))}
      />
    </div>
  );
}

function useManagerShops() {
  const queryClient = useQueryClient();
  const storedId = useStoredShopId();
  const shops = useQuery({ queryKey: managerShopsQueryKey, queryFn: fetchBizShops });
  const list = shops.data;
  const valid = list?.some((shop) => shop.id === storedId) === true;

  useEffect(() => {
    if (!list) {
      return;
    }
    if (valid) {
      return;
    }
    if (storedId) {
      // A stored id the server no longer offers would still be sent as X-Shop-Id and 404.
      clearActingShopId();
    }
    if (list.length > 0) {
      const preferred = list.find((shop) => shop.parent_id === null) ?? list[0];
      writeActingShopId(preferred.id);
    }
  }, [list, storedId, valid]);

  function select(id: string) {
    writeActingShopId(id);
    // Everything under ["biz"] and the company lists belong to the previous location.
    void queryClient.invalidateQueries({ queryKey: ["biz"] });
    void queryClient.invalidateQueries({ queryKey: ["company-shops"] });
  }

  return { shops, storedId: valid ? storedId : null, select };
}

export function ManagerShopSwitcher() {
  const { shops, storedId, select } = useManagerShops();

  if (!shops.data) {
    return null;
  }

  return <ActingShopView shops={shops.data} selectedId={storedId} onSelect={select} />;
}

/** Holds the page back until a valid location is chosen, so no request goes out without one. */
export function ManagerShopGate({ children }: { children: ReactNode }) {
  const { shops, storedId } = useManagerShops();

  if (shops.isPending) {
    return <DashboardPageSkeleton />;
  }
  if (shops.isError) {
    return <p className="m-0 text-sm text-muted">Lokacionet nuk u ngarkuan. Rifresko faqen.</p>;
  }
  if (shops.data.length === 0) {
    return (
      <p className="m-0 text-sm leading-relaxed text-muted">
        Ende nuk të është caktuar asnjë lokacion. Kërkoji pronarit të biznesit t’i caktojë.
      </p>
    );
  }
  if (!storedId) {
    return <DashboardPageSkeleton label="Duke zgjedhur lokacionin" />;
  }

  return <>{children}</>;
}

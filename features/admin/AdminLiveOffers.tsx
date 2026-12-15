"use client";

import { AdminTableSkeleton } from "@/features/admin/adminSkeletons";
import { DeleteOutlinedIcon, RestoreIcon, VisibilityOutlinedIcon } from "@/components/ui/icons";
import Link from "next/link";
import { useState } from "react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Pagination } from "@/components/ui/Pagination";
import { TableSearch } from "@/components/ui/TableSearch";
import { useToast } from "@/components/ui/Toast";
import { PENDING_OFFERS_PAGE_SIZE, type AdminOfferScope } from "@/features/admin/offersApi";
import { HiddenBadge } from "@/features/offers/HiddenBadge";
import { bundleDisplayTitle, isHiddenOffer, OFFER_STATUS_LABEL, OFFER_STATUS_HINT } from "@/features/offers/status";
import { useApprovedOffers, useDeleteHiddenOffer, useRestoreOffer } from "@/hooks/useAdminOffers";
import { formatDateShortSq } from "@/lib/format";
import { validationMessage } from "@/lib/api";
import { button, iconButton, offerStatusClass, panelLead } from "@/lib/ui";
import { Tooltip } from "@/components/ui/Tooltip";
import { CellLabel, dataCell, dataRowCard } from "@/components/ui/DataRow";
import type { OfferBundle } from "@/types";

export const ADMIN_HIDDEN_HINT = "Biznesi e ka fshehur. Nuk shfaqet publikisht derisa ta rikthesh.";

export function AdminLiveOffers({
  query,
  onQueryChange,
  q = "",
  page,
  onPageChange,
  scope = "approved",
}: {
  query: string;
  onQueryChange: (value: string) => void;
  q?: string;
  page: number;
  onPageChange: (page: number) => void;
  scope?: AdminOfferScope;
}) {
  const { data, isLoading, isError, error, refetch } = useApprovedOffers(
    page,
    q,
    scope,
  );
  const hidden = useHiddenOfferActions();

  if (isLoading) {
    return (
      <AdminTableSkeleton
        columns={3}
        label={
          scope === "all"
            ? "Duke ngarkuar ofertat"
            : scope === "hidden"
              ? "Duke ngarkuar ofertat e fshehura"
              : "Duke ngarkuar ofertat aktive"
        }
      />
    );
  }

  if (isError) {
    return (
      <div className="max-w-[40rem]">
        <p className={panelLead}>
          {validationMessage(error, "Nuk mundëm t’i ngarkojmë ofertat.")}
        </p>
        <button className={button({ variant: "secondary" })} type="button" onClick={() => refetch()}>
          Provo përsëri
        </button>
      </div>
    );
  }

  const bundles = data?.data ?? [];
  const lastPage = data?.meta?.last_page;
  const total = data?.meta?.total ?? bundles.length;
  if (lastPage !== undefined && page > lastPage) {
    onPageChange(lastPage);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line">
      <TableSearch
        value={query}
        onChange={onQueryChange}
        label="Kërko dyqanin ose titullin"
      />
      {bundles.length === 0 ? (
        <p className="m-0 px-4 py-6 text-sm leading-relaxed text-muted">
          {q === ""
            ? scope === "all"
              ? "Nuk ka oferta."
              : scope === "hidden"
                ? "Nuk ka oferta ose fletushka të fshehura."
                : "Nuk ka oferta aktive."
            : "Nuk u gjet asnjë ofertë."}
        </p>
      ) : (
        <div>
          <div className="overflow-x-auto md:grid md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto_auto_auto_auto] md:gap-x-4">
            <div className="col-span-6 hidden items-center border-b border-line bg-sunken px-4 py-3 text-xs font-bold tracking-[0.08em] text-muted uppercase md:grid md:grid-cols-subgrid">
              <span className="whitespace-nowrap">Oferta</span>
              <span className="whitespace-nowrap">Biznesi</span>
              <span className="whitespace-nowrap md:pl-6">Produkte</span>
              <span className="whitespace-nowrap md:pl-6">Skadon</span>
              <span className="whitespace-nowrap md:pl-6">Statusi</span>
              <span className="border-l border-line pl-4 whitespace-nowrap">
                Veprimet
              </span>
            </div>
            <ul className="col-span-6 m-0 list-none p-0 md:grid md:grid-cols-subgrid">
              {bundles.map((bundle) => {
                const count = bundle.items_count ?? bundle.items?.length ?? 0;
                return (
                  <li
                    key={bundle.id}
                    className={`col-span-6 grid items-center gap-3 border-b border-line px-4 py-3 last:border-b-0 md:grid-cols-subgrid md:gap-x-4 ${dataRowCard}`}
                  >
                    <Link
                      href={`/admin/offers/${bundle.id}`}
                      className={`truncate text-base font-semibold text-inherit no-underline hover:text-accent-fg ${dataCell.title} ${dataCell.titleText}`}
                    >
                      {bundleDisplayTitle(bundle)}
                    </Link>
                    <p className={`m-0 truncate text-sm font-semibold ${dataCell.meta}`}>
                      <CellLabel>Biznesi</CellLabel>
                      {bundle.business?.name ?? "Biznes"}
                    </p>
                    <p className={`m-0 text-sm font-semibold tabular-nums md:pl-6 ${dataCell.metaNowrap}`}>
                      <CellLabel>Produkte</CellLabel>
                      {count}
                    </p>
                    <p className={`m-0 text-sm font-semibold whitespace-nowrap tabular-nums md:pl-6 ${dataCell.metaNowrap}`}>
                      <CellLabel>Skadon</CellLabel>
                      {formatDateShortSq(bundle.expires_at)}
                    </p>
                    <div className={`flex flex-wrap items-center gap-1.5 self-center md:ml-6 ${isHiddenOffer(bundle) ? dataCell.statusWide : dataCell.status}`}>
                      <Tooltip content={OFFER_STATUS_HINT[bundle.status]} className="w-fit">
                        <span
                          className={`${offerStatusClass(bundle.status)} mt-0!`}
                        >
                          {OFFER_STATUS_LABEL[bundle.status]}
                        </span>
                      </Tooltip>
                      {isHiddenOffer(bundle) ? <HiddenBadge hint={ADMIN_HIDDEN_HINT} /> : null}
                    </div>
                    <div className={`flex items-center gap-1.5 border-l border-line pl-4 ${dataCell.actions}`}>
                      <Tooltip content="Shiko">
                        <Link
                          href={`/admin/offers/${bundle.id}`}
                          className={iconButton}
                          aria-label={`Shiko ${bundleDisplayTitle(bundle)}`}
                        >
                          <VisibilityOutlinedIcon fontSize="small" />
                        </Link>
                      </Tooltip>
                      {isHiddenOffer(bundle) ? (
                        <>
                          <Tooltip content="Rikthe">
                            <button
                              type="button"
                              className={iconButton}
                              aria-label={`Rikthe ${bundleDisplayTitle(bundle)}`}
                              disabled={hidden.busy}
                              onClick={() => hidden.askRestore(bundle)}
                            >
                              <RestoreIcon fontSize="small" />
                            </button>
                          </Tooltip>
                          <Tooltip content="Fshi përgjithmonë">
                            <button
                              type="button"
                              className={iconButton}
                              aria-label={`Fshi përgjithmonë ${bundleDisplayTitle(bundle)}`}
                              disabled={hidden.busy}
                              onClick={() => hidden.askDelete(bundle)}
                            >
                              <DeleteOutlinedIcon fontSize="small" className="text-danger!" />
                            </button>
                          </Tooltip>
                        </>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          <Pagination
            page={page}
            lastPage={lastPage ?? 1}
            total={total}
            perPage={PENDING_OFFERS_PAGE_SIZE}
            onPageChange={onPageChange}
          />
        </div>
      )}
      {hidden.modals}
    </div>
  );
}

/**
 * Restore / permanently delete for business-hidden offers and flyers, with
 * their confirm dialogs. Shared by the "Fshehur" list and the admin offer page.
 */
export function useHiddenOfferActions({
  onRestored,
  onDeleted,
}: {
  onRestored?: () => void;
  onDeleted?: () => void;
} = {}) {
  const restoreMutation = useRestoreOffer();
  const deleteMutation = useDeleteHiddenOffer();
  const [toRestore, setToRestore] = useState<OfferBundle | null>(null);
  const [toDelete, setToDelete] = useState<OfferBundle | null>(null);
  const { showToast } = useToast();

  async function confirmRestore() {
    if (!toRestore) {
      return;
    }
    try {
      await restoreMutation.mutateAsync(toRestore.id);
      showToast("U rikthye", { tone: "success" });
      onRestored?.();
    } catch (err) {
      showToast(validationMessage(err, "Nuk mundëm ta rikthejmë."), { tone: "error" });
    }
    setToRestore(null);
  }

  async function confirmDelete() {
    if (!toDelete) {
      return;
    }
    try {
      await deleteMutation.mutateAsync(toDelete.id);
      showToast("U fshi përgjithmonë", { tone: "success" });
      onDeleted?.();
    } catch (err) {
      showToast(validationMessage(err, "Nuk mundëm ta fshijmë."), { tone: "error" });
    }
    setToDelete(null);
  }

  const modals = (
    <>
      <ConfirmModal
        open={toRestore !== null}
        title="Rikthe"
        message={
          toRestore
            ? `Rikthe “${bundleDisplayTitle(toRestore)}”? Kthehet me statusin “${OFFER_STATUS_LABEL[toRestore.status]}” dhe, nëse është aktive, shfaqet sërish në faqen publike.`
            : ""
        }
        confirmLabel="Rikthe"
        cancelLabel="Anulo"
        pending={restoreMutation.isPending}
        onConfirm={confirmRestore}
        onClose={() => {
          if (!restoreMutation.isPending) {
            setToRestore(null);
          }
        }}
      />
      <ConfirmModal
        open={toDelete !== null}
        title="Fshi përgjithmonë"
        message={
          toDelete
            ? `Fshi përgjithmonë “${bundleDisplayTitle(toDelete)}” bashkë me produktet dhe fotot? Ky veprim nuk mund të kthehet.`
            : ""
        }
        confirmLabel="Fshi përgjithmonë"
        cancelLabel="Anulo"
        danger
        pending={deleteMutation.isPending}
        onConfirm={confirmDelete}
        onClose={() => {
          if (!deleteMutation.isPending) {
            setToDelete(null);
          }
        }}
      />
    </>
  );

  return {
    askRestore: setToRestore,
    askDelete: setToDelete,
    busy: restoreMutation.isPending || deleteMutation.isPending,
    modals,
  };
}

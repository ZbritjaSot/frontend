"use client";

import { AdminTableSkeleton } from "@/features/admin/adminSkeletons";
import { VisibilityOutlinedIcon } from "@/components/ui/icons";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Pagination } from "@/components/ui/Pagination";
import { TableSearch } from "@/components/ui/TableSearch";
import { useToast } from "@/components/ui/Toast";
import { PENDING_OFFERS_PAGE_SIZE } from "@/features/admin/offersApi";
import { bundleDisplayTitle, OFFER_STATUS_LABEL, publicBundlePath, OFFER_STATUS_HINT } from "@/features/offers/status";
import { useApproveOffer, usePendingOffers } from "@/hooks/useAdminOffers";
import { useMe } from "@/hooks/useAuth";
import { isEmployeeUser } from "@/lib/permissions";
import { formatDateShortSq } from "@/lib/format";
import { validationMessage } from "@/lib/api";
import { button, iconButton, offerStatusClass, panelLead } from "@/lib/ui";
import type { OfferBundle } from "@/types";
import { Tooltip } from "@/components/ui/Tooltip";
import { CellLabel, dataCell, dataRowCard } from "@/components/ui/DataRow";

function PendingRow({
  bundle,
  pending,
  onApprove,
  canApprove,
}: {
  bundle: OfferBundle;
  pending: boolean;
  onApprove: (bundle: OfferBundle) => void;
  /** False for an employee's own flyer: someone else has to approve it. */
  canApprove: boolean;
}) {
  const count = bundle.items_count ?? bundle.items?.length ?? 0;

  return (
    <li className={`col-span-6 grid items-center gap-3 border-b border-line px-4 py-3 last:border-b-0 md:grid-cols-subgrid md:gap-x-4 ${dataRowCard}`}>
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
      <Tooltip content={OFFER_STATUS_HINT[bundle.status]} className={`w-fit self-center md:ml-6 ${dataCell.status}`}>
        <span
          className={`${offerStatusClass(bundle.status)} mt-0!`}
        >
          {OFFER_STATUS_LABEL[bundle.status]}
        </span>
      </Tooltip>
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
        {canApprove ? (
          <Tooltip content="Aprovo fletushkën">
            <button
              type="button"
              className={button({ size: "sm" })}
              aria-label={`Aprovo ${bundleDisplayTitle(bundle)}`}
              aria-busy={pending}
              disabled={pending}
              onClick={() => onApprove(bundle)}
            >
              Aprovo
            </button>
          </Tooltip>
        ) : (
          <span className="text-xs font-semibold text-muted">Pret një koleg</span>
        )}
      </div>
    </li>
  );
}

export function AdminPendingOffers({
  query,
  onQueryChange,
  q = "",
  page,
  onPageChange,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  q?: string;
  page: number;
  onPageChange: (page: number) => void;
}) {
  const { data, isLoading, isError, error, refetch } = usePendingOffers(page, q);
  const approve = useApproveOffer();
  const { data: me } = useMe();
  const isEmployee = isEmployeeUser(me);
  const [confirm, setConfirm] = useState<OfferBundle | null>(null);
  const { showToast } = useToast();
  const lastPage = data?.meta?.last_page;

  useEffect(() => {
    if (isLoading || isError || lastPage === undefined || page <= lastPage) {
      return;
    }
    onPageChange(lastPage);
  }, [isLoading, isError, lastPage, page, onPageChange]);

  if (isLoading) {
    return <AdminTableSkeleton label="Duke ngarkuar listën" columns={3} />;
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
  const total = data?.meta?.total ?? bundles.length;

  return (
    <div className="overflow-hidden rounded-2xl border border-line">
      <TableSearch
        value={query}
        onChange={onQueryChange}
        label="Kërko dyqanin ose titullin"
      />
      {bundles.length === 0 ? (
        <p className="m-0 px-4 py-6 text-sm leading-relaxed text-muted">
          {q === "" ? "Nuk ka oferta në pritje." : "Nuk u gjet asnjë ofertë."}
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
              {bundles.map((bundle) => (
                <PendingRow
                  key={bundle.id}
                  bundle={bundle}
                  pending={approve.isPending}
                  onApprove={setConfirm}
                  canApprove={!(isEmployee && bundle.created_by === me?.id)}
                />
              ))}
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
      <ConfirmModal
        open={confirm !== null}
        title="Aprovo fletushkën"
        message={
          approve.isError
            ? validationMessage(approve.error, "Nuk mundëm ta aprovojmë.")
            : confirm
              ? `Aprovo “${bundleDisplayTitle(confirm)}”? Dalin në faqen publike.`
              : ""
        }
        confirmLabel="Aprovo"
        pending={approve.isPending}
        onClose={() => {
          if (!approve.isPending) {
            approve.reset();
            setConfirm(null);
          }
        }}
        onConfirm={() => {
          if (!confirm) {
            return;
          }
          const target = confirm;
          approve.mutate(target.id, {
            onSuccess: () => {
              setConfirm(null);
              const path = publicBundlePath(target);
              showToast("U aprovua", {
                tone: "success",
                action: path
                  ? { label: "Shiko në faqe", onClick: () => window.open(path, "_blank", "noopener,noreferrer") }
                  : undefined,
              });
            },
            onError: (err) => {
              showToast(validationMessage(err, "Nuk mundëm ta aprovojmë."), {
                tone: "error",
              });
            },
          });
        }}
      />
    </div>
  );
}

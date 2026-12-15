"use client";

import { AdminRowsSkeleton } from "@/features/admin/adminSkeletons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Pagination } from "@/components/ui/Pagination";
import { TableSearch } from "@/components/ui/TableSearch";
import { useToast } from "@/components/ui/Toast";
import { FlagOutlinedIcon, MailOutlinedIcon, OpenInNewOutlinedIcon } from "@/components/ui/icons";
import { whatsappHref } from "@/features/business/links";
import {
  closeOfferPriceReports,
  contactMailHref,
  fetchOfferPriceReports,
  fetchReportedOffers,
  REPEATED_REPORTS_THRESHOLD,
  type PriceReport,
  type PriceReportStatus,
  type ReportedOffer,
} from "@/features/admin/priceReportsApi";
import { validationMessage } from "@/lib/api";
import { formatDateTimeShortSq, formatEurFromCents } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { button, pageTitle, panelLead, statusBadge } from "@/lib/ui";

export const adminPriceReportsQueryKey = ["admin", "price-reports"] as const;

const chipOn =
  "inline-flex min-h-10 cursor-pointer items-center rounded-full border border-accent bg-accent px-4 text-sm font-bold text-charcoal";
const chipOff =
  "inline-flex min-h-10 cursor-pointer items-center rounded-full border border-line bg-transparent px-4 text-sm font-bold text-muted hover:text-ink";

const statusCopy: Record<PriceReportStatus, string> = {
  open: "I hapur",
  resolved: "I zgjidhur",
  dismissed: "I hedhur poshtë",
};

export function AdminPriceReports() {
  const [status, setStatus] = useState<"open" | "all">("open");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = useDeferredValue(search);
  const offers = useQuery({
    queryKey: [...adminPriceReportsQueryKey, "offers", status, q, page],
    queryFn: () => fetchReportedOffers({ status, q, page }),
    placeholderData: (previous) => previous,
  });

  return (
    <div className="grid gap-6">
      <div>
        <h1 className={pageTitle}>Raportimet e çmimeve</h1>
        <p className={panelLead}>
          Blerësit raportojnë çmime të pasakta ose të dyshimta. Produktet me më shumë raportime të hapura dalin të parat.
        </p>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Statusi">
        {(
          [
            { id: "open", label: "Të hapura" },
            { id: "all", label: "Të gjitha" },
          ] as const
        ).map((filter) => (
          <button
            key={filter.id}
            type="button"
            aria-pressed={status === filter.id}
            className={status === filter.id ? chipOn : chipOff}
            onClick={() => {
              setStatus(filter.id);
              setPage(1);
            }}
          >
            {filter.label}
          </button>
        ))}
      </div>
      <div className="overflow-hidden rounded-2xl border border-line">
        <TableSearch
          value={search}
          label="Kërko produktin ose biznesin"
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
        />
        {offers.isLoading ? (
          <AdminRowsSkeleton label="Duke ngarkuar raportimet" bordered={false} />
        ) : offers.isError ? (
          <div className="grid gap-3 p-6">
            <p className={panelLead}>{validationMessage(offers.error, "Raportimet nuk u ngarkuan.")}</p>
            <button className={`${button({ variant: "secondary" })} w-fit`} type="button" onClick={() => offers.refetch()}>
              Provo përsëri
            </button>
          </div>
        ) : (offers.data?.data.length ?? 0) === 0 ? (
          <p className={`${panelLead} p-6`}>
            {status === "open" ? "Asnjë raportim i hapur. Gjithçka në rregull." : "Ende pa raportime."}
          </p>
        ) : (
          <>
            <ul className="m-0 list-none p-0">
              {offers.data?.data.map((offer) => (
                <ReportedOfferRow key={offer.id} offer={offer} />
              ))}
            </ul>
            <Pagination
              page={offers.data?.meta?.current_page ?? page}
              lastPage={offers.data?.meta?.last_page ?? 1}
              total={offers.data?.meta?.total ?? 0}
              perPage={offers.data?.meta?.per_page ?? 20}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </div>
  );
}

function ReportCount({ offer }: { offer: ReportedOffer }) {
  const repeated = offer.open_reports_count >= REPEATED_REPORTS_THRESHOLD;
  if (offer.open_reports_count === 0) {
    return (
      <span className={`${statusBadge} mt-0 w-fit bg-sunken text-ink`}>
        {offer.reports_count} {offer.reports_count === 1 ? "raportim" : "raportime"} · mbyllur
      </span>
    );
  }
  return (
    <span
      className={`${statusBadge} mt-0 inline-flex w-fit items-center gap-1 ${repeated ? "bg-danger-soft" : "bg-pending"}`}
      title={`${offer.open_reports_count} të hapura nga ${offer.reports_count} gjithsej`}
    >
      <FlagOutlinedIcon sx={{ fontSize: 14 }} aria-hidden />
      {offer.open_reports_count} {offer.open_reports_count === 1 ? "raportim" : "raportime"}
      {repeated ? " · i përsëritur" : ""}
    </span>
  );
}

function ReportedOfferRow({ offer }: { offer: ReportedOffer }) {
  const [expanded, setExpanded] = useState(false);
  const [confirm, setConfirm] = useState<Exclude<PriceReportStatus, "open"> | null>(null);
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const reports = useQuery({
    queryKey: [...adminPriceReportsQueryKey, "reports", offer.id],
    queryFn: () => fetchOfferPriceReports(offer.id),
    enabled: expanded,
  });
  const close = useMutation({
    mutationFn: (next: Exclude<PriceReportStatus, "open">) => closeOfferPriceReports(offer.id, next),
    onSuccess: (closed, next) => {
      setConfirm(null);
      void queryClient.invalidateQueries({ queryKey: adminPriceReportsQueryKey });
      showToast(
        next === "resolved"
          ? `${closed} ${closed === 1 ? "raportim u shënua" : "raportime u shënuan"} si të zgjidhura.`
          : `${closed} ${closed === 1 ? "raportim u hodh" : "raportime u hodhën"} poshtë.`,
        { tone: "success" },
      );
    },
    onError: (error) => {
      showToast(validationMessage(error, "Veprimi nuk u krye."), { tone: "error" });
    },
  });

  const publicUrl = `${SITE_URL}/offers/${offer.id}`;
  const mailHref = contactMailHref(offer, publicUrl, reports.data ?? []);
  const whatsapp = offer.business?.contact.whatsapp ? whatsappHref(offer.business.contact.whatsapp) : null;
  const panelId = `price-reports-${offer.id}`;

  return (
    <li className="grid gap-3 border-t border-line px-4 py-4 first:border-t-0">
      <div className="grid gap-3 sm:grid-cols-[4rem_minmax(0,1fr)_auto] sm:items-center">
        <div className="hidden size-16 overflow-hidden rounded-xl border border-line bg-white sm:block">
          {offer.image?.thumb_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={offer.image.thumb_url} alt="" className="size-full object-contain" loading="lazy" />
          ) : null}
        </div>
        <div className="min-w-0">
          <p className="m-0 truncate font-bold">{offer.name}</p>
          <p className="m-0 truncate text-sm text-muted">
            {offer.business?.name ?? "Pa biznes"}
            {offer.business?.city ? ` · ${offer.business.city}` : ""}
            {offer.discounted_price != null ? ` · ${formatEurFromCents(offer.discounted_price)}` : ""}
            {offer.original_price != null && offer.original_price !== offer.discounted_price
              ? ` (ishte ${formatEurFromCents(offer.original_price)})`
              : ""}
          </p>
          {offer.latest_report_at ? (
            <p className="m-0 text-xs text-muted">I fundit: {formatDateTimeShortSq(offer.latest_report_at)}</p>
          ) : null}
        </div>
        <ReportCount offer={offer} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={button({ variant: "secondary", size: "sm" })}
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? "Fshih raportimet" : "Shiko raportimet"}
        </button>
        {mailHref ? (
          <a className={button({ variant: "secondary", size: "sm" })} href={mailHref}>
            <MailOutlinedIcon sx={{ fontSize: 16 }} aria-hidden />
            Shkruaj biznesit
          </a>
        ) : null}
        {whatsapp ? (
          <a className={button({ variant: "secondary", size: "sm" })} href={whatsapp} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
        ) : null}
        <Link className={button({ variant: "ghost", size: "sm" })} href={`/offers/${offer.id}`} target="_blank">
          Shiko ofertën
          <OpenInNewOutlinedIcon sx={{ fontSize: 16 }} aria-hidden />
        </Link>
        {offer.bundle ? (
          <Link className={button({ variant: "ghost", size: "sm" })} href={`/admin/offers/${offer.bundle.id}`}>
            Hap fletushkën
          </Link>
        ) : null}
        {offer.open_reports_count > 0 ? (
          <span className="ml-auto flex flex-wrap gap-2">
            <button
              type="button"
              className={button({ size: "sm" })}
              disabled={close.isPending}
              onClick={() => setConfirm("resolved")}
            >
              Shëno si të zgjidhur
            </button>
            <button
              type="button"
              className={button({ variant: "ghost", size: "sm" })}
              disabled={close.isPending}
              onClick={() => setConfirm("dismissed")}
            >
              Hidh poshtë
            </button>
          </span>
        ) : null}
      </div>
      {offer.business && !mailHref && !whatsapp ? (
        <p className="m-0 text-sm text-muted">
          Ky biznes nuk ka email ose WhatsApp. Hap{" "}
          <Link className="underline" href={`/admin/businesses/${offer.business.id}`}>
            profilin e biznesit
          </Link>
          .
        </p>
      ) : null}
      {expanded ? (
        <div id={panelId} className="rounded-xl bg-sunken p-3">
          {reports.isLoading ? (
            <AdminRowsSkeleton label="Duke ngarkuar mesazhet" rows={2} bordered={false} />
          ) : reports.isError ? (
            <p className={panelLead}>{validationMessage(reports.error, "Mesazhet nuk u ngarkuan.")}</p>
          ) : (
            <ul className="m-0 grid list-none gap-2 p-0">
              {(reports.data ?? []).map((report) => (
                <ReportMessage key={report.id} report={report} />
              ))}
            </ul>
          )}
        </div>
      ) : null}
      <ConfirmModal
        open={confirm !== null}
        title={confirm === "resolved" ? "Shëno si të zgjidhur?" : "Hidh poshtë raportimet?"}
        message={
          confirm === "resolved"
            ? `${offer.open_reports_count} raportimet e hapura për “${offer.name}” do të mbyllen si të zgjidhura.`
            : `${offer.open_reports_count} raportimet e hapura për “${offer.name}” do të mbyllen si të pavlefshme.`
        }
        confirmLabel={confirm === "resolved" ? "Po, u zgjidh" : "Po, hidhi poshtë"}
        pending={close.isPending}
        onConfirm={() => {
          if (confirm) {
            close.mutate(confirm);
          }
        }}
        onClose={() => setConfirm(null)}
      />
    </li>
  );
}

function ReportMessage({ report }: { report: PriceReport }) {
  return (
    <li className="rounded-lg border border-line bg-elevated px-3 py-2">
      <p className="m-0 text-sm leading-relaxed break-words whitespace-pre-line">{report.message}</p>
      <p className="m-0 mt-1 text-xs text-muted">
        {formatDateTimeShortSq(report.created_at)} · {statusCopy[report.status]}
        {report.resolver_name ? ` nga ${report.resolver_name}` : ""}
      </p>
    </li>
  );
}

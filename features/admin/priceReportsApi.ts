import { apiFetch } from "@/lib/api";
import type { OfferImage, Paginated } from "@/types";

export type PriceReportStatus = "open" | "resolved" | "dismissed";

/** At or above this many open reports a product is flagged as repeatedly reported. */
export const REPEATED_REPORTS_THRESHOLD = 3;

export type ReportedOffer = {
  id: string;
  name: string;
  original_price: number | null;
  discounted_price: number | null;
  discount_percent: number | null;
  image: OfferImage | null;
  bundle: {
    id: string;
    title: string;
    status: string;
    expires_at: string | null;
    is_hidden: boolean;
  } | null;
  business: {
    id: string;
    name: string;
    city: string | null;
    contact: { name: string | null; email: string | null; whatsapp: string | null };
  } | null;
  open_reports_count: number;
  reports_count: number;
  latest_report_at: string | null;
};

export type PriceReport = {
  id: string;
  message: string;
  status: PriceReportStatus;
  created_at: string;
  resolved_at: string | null;
  resolver_name?: string | null;
};

export function fetchReportedOffers(filter: {
  status: "open" | "all";
  q?: string;
  page?: number;
}): Promise<Paginated<ReportedOffer>> {
  const params = new URLSearchParams({ status: filter.status });
  if (filter.q?.trim()) {
    params.set("q", filter.q.trim());
  }
  if (filter.page && filter.page > 1) {
    params.set("page", String(filter.page));
  }
  return apiFetch<Paginated<ReportedOffer>>(`/admin/price-reports?${params.toString()}`, { auth: true });
}

export async function fetchOpenPriceReportCount(): Promise<number> {
  const payload = await apiFetch<{ data: { open: number } }>("/admin/price-reports/summary", { auth: true });
  return payload.data.open;
}

export async function fetchOfferPriceReports(offerId: string): Promise<PriceReport[]> {
  const payload = await apiFetch<{ data: PriceReport[] }>(
    `/admin/price-reports/offers/${encodeURIComponent(offerId)}`,
    { auth: true },
  );
  return payload.data;
}

export async function closeOfferPriceReports(
  offerId: string,
  status: Exclude<PriceReportStatus, "open">,
): Promise<number> {
  const payload = await apiFetch<{ data: { closed: number } }>(
    `/admin/price-reports/offers/${encodeURIComponent(offerId)}/close`,
    { method: "POST", auth: true, body: JSON.stringify({ status }) },
  );
  return payload.data.closed;
}

/** Pre-filled email to the shop about one reported product. */
export function contactMailHref(offer: ReportedOffer, publicUrl: string, reports: PriceReport[] = []): string | null {
  const email = offer.business?.contact.email;
  if (!email) {
    return null;
  }
  const quotes = reports
    .filter((report) => report.status === "open")
    .slice(0, 5)
    .map((report) => `- "${report.message}"`)
    .join("\n");
  const subject = `Raportim çmimi: ${offer.name}`;
  const body = [
    `Përshëndetje${offer.business?.contact.name ? ` ${offer.business.contact.name}` : ""},`,
    "",
    `Kemi marrë ${offer.open_reports_count} raportim${offer.open_reports_count === 1 ? "" : "e"} nga blerësit se çmimi i produktit "${offer.name}" mund të jetë i pasaktë.`,
    publicUrl,
    ...(quotes ? ["", "Çfarë na shkruan blerësit:", quotes] : []),
    "",
    "Ju lutemi kontrolloni çmimin dhe na njoftoni ose përditësoni ofertën.",
    "",
    "Faleminderit,",
    "ZbritjaSot",
  ].join("\n");
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

import { toApiBody, type BundleCatalog } from "@/features/offers/bizApi";
import { apiFetch } from "@/lib/api";
import type { OfferBundleFormInput } from "@/schemas/offer";
import type { OfferBundle, Paginated } from "@/types";

type BundlePayload = { data: OfferBundle };

export const PENDING_OFFERS_PAGE_SIZE = 15;

/** Admin offer board lists: live ("Aktive"), everything, or business-hidden items. */
export type AdminOfferScope = "approved" | "all" | "hidden";

export async function fetchPendingOffers(
  page = 1,
  perPage = PENDING_OFFERS_PAGE_SIZE,
  q = "",
): Promise<Paginated<OfferBundle>> {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  });
  if (q.trim() !== "") {
    params.set("q", q.trim());
  }

  return apiFetch<Paginated<OfferBundle>>(
    `/admin/offer-bundles/pending?${params.toString()}`,
    { auth: true },
  );
}

export async function fetchAdminOfferBundle(id: string): Promise<OfferBundle> {
  const payload = await apiFetch<BundlePayload>(
    `/admin/offer-bundles/${id}`,
    { auth: true },
  );
  return payload.data;
}

export async function approveOffer(id: string): Promise<OfferBundle> {
  const payload = await apiFetch<BundlePayload>(
    `/admin/offer-bundles/${id}/approve`,
    { method: "POST", auth: true },
  );
  return payload.data;
}

export async function rejectOffer(id: string, reason: string): Promise<OfferBundle> {
  const payload = await apiFetch<BundlePayload>(`/admin/offer-bundles/${id}/reject`, {
    method: "POST",
    auth: true,
    body: JSON.stringify({ reason }),
  });
  return payload.data;
}

/** An employee sends their own draft back for review. */
export async function submitStaffOffer(id: string): Promise<OfferBundle> {
  const payload = await apiFetch<BundlePayload>(`/admin/offer-bundles/${id}/submit`, { method: "POST", auth: true });
  return payload.data;
}

export async function fetchApprovedOffers(
  page = 1,
  perPage = PENDING_OFFERS_PAGE_SIZE,
  q = "",
  status: AdminOfferScope = "approved",
): Promise<Paginated<OfferBundle>> {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  });
  if (status === "approved") {
    // "Aktive" means live on the site, so hidden items are left out.
    params.set("status", "approved");
    params.set("hidden", "0");
  }
  if (status === "hidden") {
    params.set("hidden", "1");
  }
  if (q.trim() !== "") {
    params.set("q", q.trim());
  }

  return apiFetch<Paginated<OfferBundle>>(
    `/admin/offer-bundles?${params.toString()}`,
    { auth: true },
  );
}

export type ActiveStore = {
  id: string;
  name: string;
  city: string | null;
  parent_id: string | null;
  logo_url?: string | null;
};

export async function fetchActiveStores(): Promise<ActiveStore[]> {
  const payload = await apiFetch<{ data: ActiveStore[] }>(
    "/admin/offer-bundles/stores",
    { auth: true },
  );
  return payload.data;
}

export async function fetchAdminBusinessBundles(
  businessId: string,
  page = 1,
  perPage = PENDING_OFFERS_PAGE_SIZE,
  q = "",
  status = "",
  catalog: BundleCatalog = "flyers",
): Promise<Paginated<OfferBundle>> {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
    business_id: businessId,
    kind: catalog,
  });
  if (status !== "") {
    params.set("status", status);
  }
  if (q.trim() !== "") {
    params.set("q", q.trim());
  }

  return apiFetch<Paginated<OfferBundle>>(
    `/admin/offer-bundles?${params.toString()}`,
    { auth: true },
  );
}

export async function createAdminOfferBundle(
  businessId: string,
  input: OfferBundleFormInput,
  catalog: BundleCatalog = "flyers",
): Promise<OfferBundle> {
  const payload = await apiFetch<BundlePayload>("/admin/offer-bundles", {
    method: "POST",
    auth: true,
    body: JSON.stringify({
      ...toApiBody(input, catalog),
      business_id: businessId,
    }),
  });
  return payload.data;
}

export async function updateAdminOfferBundle(
  id: string,
  input: OfferBundleFormInput,
): Promise<OfferBundle> {
  const payload = await apiFetch<BundlePayload>(`/admin/offer-bundles/${id}`, {
    method: "PUT",
    auth: true,
    body: JSON.stringify(toApiBody(input)),
  });
  return payload.data;
}

export async function takeDownOffer(
  id: string,
  reason: string,
): Promise<OfferBundle> {
  const payload = await apiFetch<BundlePayload>(
    `/admin/offer-bundles/${id}/take-down`,
    {
      method: "POST",
      auth: true,
      body: JSON.stringify({ reason }),
    },
  );
  return payload.data;
}

/** Un-hide: the offer/flyer goes back to the status it had before it was hidden. */
export async function restoreOffer(id: string): Promise<OfferBundle> {
  const payload = await apiFetch<BundlePayload>(
    `/admin/offer-bundles/${id}/restore`,
    { method: "POST", auth: true },
  );
  return payload.data;
}

/** Permanent delete. The API only accepts hidden offers/flyers. */
export async function deleteHiddenOffer(id: string): Promise<void> {
  await apiFetch<void>(`/admin/offer-bundles/${id}`, {
    method: "DELETE",
    auth: true,
  });
}

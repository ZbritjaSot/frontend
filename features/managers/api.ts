import { apiFetch } from "@/lib/api";
import type { CompanyShop, Paginated } from "@/types";

export type ManagerLocation = {
  id: string;
  name: string;
  city?: string | null;
  is_main: boolean;
};

export type BizManager = {
  id: string;
  name: string;
  email: string;
  invite_pending: boolean;
  locations: ManagerLocation[];
  /** Only in the super admin's list: the business the manager works for. */
  company?: { id: string; name: string };
};

export const managersQueryKey = ["biz", "managers"] as const;

export async function fetchManagers(): Promise<BizManager[]> {
  const payload = await apiFetch<{ data: BizManager[] }>("/biz/managers", { auth: true });
  return payload.data;
}

export async function inviteManager(input: {
  name: string;
  email: string;
  location_ids: string[];
}): Promise<BizManager> {
  const payload = await apiFetch<{ data: BizManager }>("/biz/managers", {
    method: "POST",
    auth: true,
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function updateManagerLocations(id: string, locationIds: string[]): Promise<BizManager> {
  const payload = await apiFetch<{ data: BizManager }>(`/biz/managers/${id}`, {
    method: "PUT",
    auth: true,
    body: JSON.stringify({ location_ids: locationIds }),
  });
  return payload.data;
}

export async function resendManagerInvite(id: string): Promise<void> {
  await apiFetch<void>(`/biz/managers/${id}/resend-invite`, { method: "POST", auth: true });
}

export async function deleteManager(id: string): Promise<void> {
  await apiFetch<void>(`/biz/managers/${id}`, { method: "DELETE", auth: true });
}

/** Super admin: every manager on the platform, optionally for one business. */
export const adminManagersQueryKey = ["admin", "managers"] as const;

export async function fetchAdminManagers(page = 1, q = "", businessId = ""): Promise<Paginated<BizManager>> {
  const params = new URLSearchParams({ page: String(page), per_page: "15" });
  if (q.trim() !== "") {
    params.set("q", q.trim());
  }
  if (businessId !== "") {
    params.set("business_id", businessId);
  }
  return apiFetch<Paginated<BizManager>>(`/admin/managers?${params.toString()}`, { auth: true });
}

export async function fetchAdminCompanyShops(businessId: string): Promise<CompanyShop[]> {
  const payload = await apiFetch<{ data: CompanyShop[] }>(`/admin/businesses/${businessId}/company-shops`, { auth: true });
  return payload.data;
}

export async function adminInviteManager(
  businessId: string,
  input: { name: string; email: string; location_ids: string[] },
): Promise<BizManager> {
  const payload = await apiFetch<{ data: BizManager }>(`/admin/businesses/${businessId}/managers`, {
    method: "POST",
    auth: true,
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function adminUpdateManagerLocations(id: string, locationIds: string[]): Promise<BizManager> {
  const payload = await apiFetch<{ data: BizManager }>(`/admin/managers/${id}`, {
    method: "PUT",
    auth: true,
    body: JSON.stringify({ location_ids: locationIds }),
  });
  return payload.data;
}

export async function adminResendManagerInvite(id: string): Promise<void> {
  await apiFetch<void>(`/admin/managers/${id}/resend-invite`, { method: "POST", auth: true });
}

export async function adminDeleteManager(id: string): Promise<void> {
  await apiFetch<void>(`/admin/managers/${id}`, { method: "DELETE", auth: true });
}

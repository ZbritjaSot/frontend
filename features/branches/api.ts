import { apiFetch } from "@/lib/api";
import type { Business, CompanyShop, Paginated } from "@/types";

type ListPayload<T> = { data: T };

export async function fetchBizShops(): Promise<CompanyShop[]> {
  const payload = await apiFetch<ListPayload<CompanyShop[]>>("/biz/shops", {
    auth: true,
  });
  return payload.data;
}

export async function fetchBizBranches(): Promise<Business[]> {
  const payload = await apiFetch<Paginated<Business>>("/biz/branches", {
    auth: true,
  });
  return payload.data;
}

export type BranchInput = {
  name: string;
  street: string;
  neighborhood?: string | null;
  village?: string | null;
  municipality?: string | null;
  city: string;
  latitude: number;
  longitude: number;
};

export async function createBizBranch(input: BranchInput): Promise<Business> {
  const payload = await apiFetch<{ data: Business }>("/biz/branches", {
    method: "POST",
    auth: true,
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function fetchBizCompanyShops(): Promise<CompanyShop[]> {
  const payload = await apiFetch<ListPayload<CompanyShop[]>>("/biz/company-shops", {
    auth: true,
  });
  return payload.data;
}

export async function fetchAdminBranches(businessId: string): Promise<Business[]> {
  const payload = await apiFetch<Paginated<Business>>(
    `/admin/businesses/${businessId}/branches`,
    { auth: true },
  );
  return payload.data;
}

export async function createAdminBranch(
  businessId: string,
  input: BranchInput,
): Promise<Business> {
  const payload = await apiFetch<{ data: Business }>(
    `/admin/businesses/${businessId}/branches`,
    {
      method: "POST",
      auth: true,
      body: JSON.stringify(input),
    },
  );
  return payload.data;
}

export async function approveAdminBranch(businessId: string): Promise<Business> {
  const payload = await apiFetch<{ data: Business }>(
    `/admin/businesses/${businessId}/approve`,
    { method: "POST", auth: true },
  );
  return payload.data;
}

export async function makeAdminBranchMain(businessId: string): Promise<Business> {
  const payload = await apiFetch<{ data: Business }>(
    `/admin/businesses/${businessId}/make-main`,
    { method: "POST", auth: true },
  );
  return payload.data;
}

export async function deleteAdminBranch(businessId: string): Promise<void> {
  await apiFetch<void>(`/admin/businesses/${businessId}`, {
    method: "DELETE",
    auth: true,
  });
}

export async function fetchAdminCompanyShops(businessId: string): Promise<CompanyShop[]> {
  const payload = await apiFetch<ListPayload<CompanyShop[]>>(
    `/admin/businesses/${businessId}/company-shops`,
    { auth: true },
  );
  return payload.data;
}

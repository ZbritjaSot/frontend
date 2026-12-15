import { apiFetch } from "@/lib/api";
import type { AdminAccount, Paginated } from "@/types";

export const ADMIN_ACCOUNTS_PAGE_SIZE = 15;

export async function fetchAdminAccounts(page = 1, q = ""): Promise<Paginated<AdminAccount>> {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(ADMIN_ACCOUNTS_PAGE_SIZE),
  });
  const search = q.trim();
  if (search !== "") {
    params.set("q", search);
  }

  return apiFetch<Paginated<AdminAccount>>(`/admin/accounts?${params.toString()}`, { auth: true });
}

export async function createAdminAccount(input: { name: string; email: string }): Promise<AdminAccount> {
  const payload = await apiFetch<{ data: AdminAccount }>("/admin/accounts", {
    method: "POST",
    auth: true,
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function deleteAdminAccount(id: string): Promise<void> {
  await apiFetch<void>(`/admin/accounts/${id}`, { method: "DELETE", auth: true });
}

export type AccountKind = "admins" | "employees";

/** Admins and employees share one list, form and invite flow; only the endpoint differs. */
export async function fetchStaffAccounts(kind: AccountKind, page = 1, q = ""): Promise<Paginated<AdminAccount>> {
  if (kind === "admins") {
    return fetchAdminAccounts(page, q);
  }
  const params = new URLSearchParams({ page: String(page), per_page: String(ADMIN_ACCOUNTS_PAGE_SIZE) });
  if (q.trim() !== "") {
    params.set("q", q.trim());
  }
  return apiFetch<Paginated<AdminAccount>>(`/admin/employees?${params.toString()}`, { auth: true });
}

export async function createStaffAccount(kind: AccountKind, input: { name: string; email: string }): Promise<AdminAccount> {
  if (kind === "admins") {
    return createAdminAccount(input);
  }
  const payload = await apiFetch<{ data: AdminAccount }>("/admin/employees", {
    method: "POST",
    auth: true,
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function deleteStaffAccount(kind: AccountKind, id: string): Promise<void> {
  await apiFetch<void>(`/admin/${kind === "admins" ? "accounts" : "employees"}/${id}`, { method: "DELETE", auth: true });
}

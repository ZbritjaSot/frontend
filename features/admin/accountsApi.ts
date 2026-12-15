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

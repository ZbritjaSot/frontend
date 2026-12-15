import { apiFetch } from "@/lib/api";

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

import { apiFetch } from "@/lib/api";
import type { OpeningHours, OpeningHoursDay } from "@/types";

export type OpeningHoursInput = {
  is_open_24_7: boolean;
  /** Empty (hours not set) or all seven days. */
  days: OpeningHoursDay[];
};

/** `null` = the signed-in shop (or the shop a manager acts for); an id = admin editing that shop. */
function hoursPath(businessId: string | null): string {
  return businessId === null ? "/biz/business/hours" : `/admin/businesses/${businessId}/hours`;
}

/** Under `["biz"]` for the signed-in shop, so the manager shop switcher's refresh covers it. */
export function openingHoursQueryKey(businessId: string | null) {
  return businessId === null
    ? (["biz", "opening-hours"] as const)
    : (["admin", "opening-hours", businessId] as const);
}

export async function fetchOpeningHours(businessId: string | null): Promise<OpeningHours> {
  const payload = await apiFetch<{ data: OpeningHours }>(hoursPath(businessId), { auth: true });
  return payload.data;
}

export async function saveOpeningHours(
  businessId: string | null,
  body: OpeningHoursInput,
): Promise<OpeningHours> {
  const payload = await apiFetch<{ data: OpeningHours }>(hoursPath(businessId), {
    method: "PUT",
    auth: true,
    body: JSON.stringify(body),
  });
  return payload.data;
}

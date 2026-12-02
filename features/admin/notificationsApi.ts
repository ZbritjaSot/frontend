import { apiFetch } from "@/lib/api";
import type { Paginated } from "@/types";

export const NOTIFICATIONS_PAGE_SIZE = 10;

export type ComposableNotificationType = "announcement" | "promotion";

export type NotificationPlatform = "ios" | "android";

/** Mirrors the audience specs the API accepts from the dashboard composer. */
export type NotificationAudience =
  | { type: "all_devices"; platform: NotificationPlatform | null }
  | { type: "devices_in_cities"; city_ids: string[] }
  | { type: "shop_followers"; business_ids: string[] };

export type AdminNotificationStatus = "scheduled" | "sending" | "sent" | "cancelled" | "failed";

export type AdminNotification = {
  id: string;
  type: ComposableNotificationType;
  title: string;
  body: string;
  url: string | null;
  audience: NotificationAudience;
  audience_label: string;
  status: AdminNotificationStatus;
  scheduled_at: string | null;
  dispatched_at: string | null;
  created_at: string | null;
  created_by: { id: string; name: string } | null;
  stats: { recipients: number; push: number; delivered: number; failed: number; opened: number };
};

export type NotificationOptions = {
  types: { value: ComposableNotificationType; label: string; description: string; promotional: boolean }[];
  platforms: NotificationPlatform[];
  cities: { id: string; name: string }[];
  limits: { title: number; body: number; daily: number; used_today: number };
  timezone: string;
};

export type NotificationEstimate = { recipients: number; push: number };

export type ComposeNotificationInput = {
  type: ComposableNotificationType;
  title: string;
  body: string;
  url: string | null;
  audience: NotificationAudience;
  /** Local Kosovo time, `YYYY-MM-DDTHH:mm`; null sends now. */
  scheduled_at: string | null;
  confirm?: string;
};

export async function fetchNotificationOptions() {
  const payload = await apiFetch<{ data: NotificationOptions }>("/admin/notifications/options", { auth: true });
  return payload.data;
}

export async function fetchNotificationHistory(page = 1) {
  const params = new URLSearchParams({ page: String(page), per_page: String(NOTIFICATIONS_PAGE_SIZE) });
  return apiFetch<Paginated<AdminNotification>>(`/admin/notifications?${params.toString()}`, { auth: true });
}

export async function estimateNotification(input: { type: ComposableNotificationType; audience: NotificationAudience }) {
  const payload = await apiFetch<{ data: NotificationEstimate }>("/admin/notifications/estimate", {
    method: "POST",
    auth: true,
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function composeNotification(input: ComposeNotificationInput) {
  const payload = await apiFetch<{ data: AdminNotification }>("/admin/notifications", {
    method: "POST",
    auth: true,
    body: JSON.stringify(input),
  });
  return payload.data;
}

export async function cancelNotification(id: string) {
  const payload = await apiFetch<{ data: AdminNotification }>(`/admin/notifications/${id}/cancel`, {
    method: "POST",
    auth: true,
  });
  return payload.data;
}

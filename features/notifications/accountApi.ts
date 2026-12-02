import { apiFetch } from "@/lib/api";

/** One inbox entry of the signed-in account. `url` is a dashboard path. */
export type InboxNotification = {
  id: string;
  type: string;
  category: string;
  title: string;
  body: string;
  url: string | null;
  read_at: string | null;
  opened_at: string | null;
  created_at: string;
};

export type InboxPage = {
  data: InboxNotification[];
  meta: { current_page: number; last_page: number; total: number; unread_count: number };
};

export type NotificationCategorySetting = {
  key: string;
  label: string;
  description: string;
  enabled: boolean;
  promotional: boolean;
};

export type AccountNotificationSettings = {
  push_enabled: boolean;
  categories: NotificationCategorySetting[];
};

export const INBOX_PAGE_SIZE = 15;

export function fetchAccountInbox(page = 1) {
  const params = new URLSearchParams({ page: String(page), per_page: String(INBOX_PAGE_SIZE) });
  return apiFetch<InboxPage>(`/me/notifications?${params.toString()}`, { auth: true });
}

export async function fetchAccountUnreadCount() {
  const payload = await apiFetch<{ data: { unread_count: number } }>("/me/notifications/unread-count", { auth: true });
  return payload.data.unread_count;
}

export async function markAccountNotificationRead(id: string, opened = false) {
  await apiFetch(`/me/notifications/${id}/read`, {
    method: "POST",
    auth: true,
    body: JSON.stringify({ opened }),
  });
}

export async function markAllAccountNotificationsRead() {
  await apiFetch("/me/notifications/read-all", { method: "POST", auth: true });
}

export async function dismissAccountNotification(id: string) {
  await apiFetch(`/me/notifications/${id}`, { method: "DELETE", auth: true });
}

export async function fetchAccountNotificationSettings() {
  const payload = await apiFetch<{ data: AccountNotificationSettings }>("/me/notification-settings", { auth: true });
  return payload.data;
}

export async function updateAccountNotificationSettings(categories: Record<string, boolean>) {
  const payload = await apiFetch<{ data: AccountNotificationSettings }>("/me/notification-settings", {
    method: "PUT",
    auth: true,
    body: JSON.stringify({ categories }),
  });
  return payload.data;
}

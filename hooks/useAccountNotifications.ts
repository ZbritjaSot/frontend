"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import {
  dismissAccountNotification,
  fetchAccountInbox,
  fetchAccountNotificationSettings,
  fetchAccountUnreadCount,
  markAccountNotificationRead,
  markAllAccountNotificationsRead,
  updateAccountNotificationSettings,
  type AccountNotificationSettings,
  type InboxPage,
} from "@/features/notifications/accountApi";

export const accountNotificationsKey = ["account-notifications"] as const;
const unreadKey = [...accountNotificationsKey, "unread"] as const;
const inboxKey = [...accountNotificationsKey, "inbox"] as const;
const settingsKey = [...accountNotificationsKey, "settings"] as const;

/** Unread count for the bell: refreshed every minute and when the tab regains focus. */
export function useAccountUnreadCount(enabled: boolean) {
  return useQuery({
    queryKey: unreadKey,
    queryFn: fetchAccountUnreadCount,
    enabled,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    staleTime: 30_000,
  });
}

export function useAccountInbox(enabled: boolean) {
  return useInfiniteQuery({
    queryKey: inboxKey,
    queryFn: ({ pageParam }) => fetchAccountInbox(pageParam),
    initialPageParam: 1,
    getNextPageParam: (last: InboxPage) =>
      last.meta.current_page < last.meta.last_page ? last.meta.current_page + 1 : undefined,
    enabled,
  });
}

/** Read, read-all and dismiss update the list at once and correct it from the API afterwards. */
export function useAccountInboxActions() {
  const queryClient = useQueryClient();

  const patch = (change: (page: InboxPage) => InboxPage) =>
    queryClient.setQueryData<InfiniteData<InboxPage>>(inboxKey, (data) =>
      data ? { ...data, pages: data.pages.map(change) } : data,
    );
  const settle = () => queryClient.invalidateQueries({ queryKey: accountNotificationsKey });

  const read = useMutation({
    mutationFn: ({ id, opened }: { id: string; opened: boolean }) => markAccountNotificationRead(id, opened),
    onMutate: ({ id }) => {
      const now = new Date().toISOString();
      let wasUnread = false;
      patch((page) => ({
        ...page,
        data: page.data.map((item) => {
          if (item.id === id && item.read_at === null) {
            wasUnread = true;
            return { ...item, read_at: now };
          }
          return item;
        }),
      }));
      if (wasUnread) {
        queryClient.setQueryData<number>(unreadKey, (count) => Math.max(0, (count ?? 1) - 1));
      }
    },
    onSettled: settle,
  });

  const readAll = useMutation({
    mutationFn: markAllAccountNotificationsRead,
    onMutate: () => {
      const now = new Date().toISOString();
      patch((page) => ({
        ...page,
        data: page.data.map((item) => ({ ...item, read_at: item.read_at ?? now })),
        meta: { ...page.meta, unread_count: 0 },
      }));
      queryClient.setQueryData<number>(unreadKey, 0);
    },
    onSettled: settle,
  });

  const dismiss = useMutation({
    mutationFn: dismissAccountNotification,
    onMutate: (id: string) => {
      patch((page) => ({ ...page, data: page.data.filter((item) => item.id !== id) }));
    },
    onSettled: settle,
  });

  return { read, readAll, dismiss };
}

export function useAccountNotificationSettings() {
  return useQuery({ queryKey: settingsKey, queryFn: fetchAccountNotificationSettings });
}

export function useUpdateAccountNotificationSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAccountNotificationSettings,
    onMutate: async (categories: Record<string, boolean>) => {
      await queryClient.cancelQueries({ queryKey: settingsKey });
      const previous = queryClient.getQueryData<AccountNotificationSettings>(settingsKey);
      if (previous) {
        queryClient.setQueryData<AccountNotificationSettings>(settingsKey, {
          ...previous,
          categories: previous.categories.map((category) =>
            category.key in categories ? { ...category, enabled: categories[category.key] } : category,
          ),
        });
      }
      return { previous };
    },
    onError: (_error, _change, context) => {
      if (context?.previous) {
        queryClient.setQueryData(settingsKey, context.previous);
      }
    },
    onSuccess: (saved) => queryClient.setQueryData(settingsKey, saved),
  });
}

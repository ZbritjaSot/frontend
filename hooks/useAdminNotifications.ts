"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  cancelNotification,
  composeNotification,
  estimateNotification,
  fetchNotificationHistory,
  fetchNotificationOptions,
  type ComposableNotificationType,
  type NotificationAudience,
} from "@/features/admin/notificationsApi";

export const adminNotificationsKey = ["admin", "notifications"] as const;

export function useNotificationOptions() {
  return useQuery({
    queryKey: [...adminNotificationsKey, "options"],
    queryFn: fetchNotificationOptions,
  });
}

export function useNotificationHistory(page: number) {
  return useQuery({
    queryKey: [...adminNotificationsKey, "history", page],
    queryFn: () => fetchNotificationHistory(page),
    placeholderData: keepPreviousData,
  });
}

/** `audience` should already be debounced; null skips the request (incomplete audience). */
export function useNotificationEstimate(type: ComposableNotificationType, audience: NotificationAudience | null) {
  return useQuery({
    queryKey: [...adminNotificationsKey, "estimate", type, audience],
    queryFn: () => estimateNotification({ type, audience: audience as NotificationAudience }),
    enabled: audience !== null,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

export function useComposeNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: composeNotification,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: adminNotificationsKey });
    },
  });
}

export function useCancelNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelNotification,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: adminNotificationsKey });
    },
  });
}

"use client";

import { clearActingShopId } from "@/features/biz/actingShop";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchMe, hasRole, logout as logoutRequest } from "@/features/auth/api";
import { ApiError } from "@/lib/api";
import { hasPermission, isAdminUser, isStaffUser, type AdminPermission } from "@/lib/permissions";
import type { User } from "@/types";

export const meQueryKey = ["auth", "me"] as const;

export function useMe(enabled = true) {
  return useQuery({
    queryKey: meQueryKey,
    queryFn: fetchMe,
    enabled,
    retry: false,
    staleTime: 60_000,
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return async () => {
    try {
      await logoutRequest();
    } finally {
      clearActingShopId();
      // Drop every cached query so the next account on this browser never sees this one's data.
      queryClient.clear();
      queryClient.setQueryData(meQueryKey, null);
      await queryClient.invalidateQueries({ queryKey: meQueryKey });
    }
  };
}

export function isUnauthenticated(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 401 || error.status === 419);
}

export function requireBusinessUser(user: User | undefined): user is User {
  return !!user && (hasRole(user, "business") || hasRole(user, "manager"));
}

export function requireAdminUser(user: User | undefined): user is User {
  return !!user && isAdminUser(user);
}

/** The admin area gate: admins, super admins and employees. */
export function requireStaffUser(user: User | undefined): user is User {
  return !!user && isStaffUser(user);
}

/** True once the signed-in user holds the permission (always false for regular admins). */
export function useHasPermission(permission: AdminPermission): boolean {
  const { data: user } = useMe();
  return hasPermission(user, permission);
}

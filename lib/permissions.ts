import type { User } from "@/types";

/** Mirrors backend App\\Modules\\Users\\Enums\\AdminPermission. The API enforces these; the UI only hides what would 403. */
export type AdminPermission =
  | "admins.manage"
  | "managers.manage"
  | "owners.set-password"
  | "audit.view-privileged";

export function isSuperAdmin(user: User | undefined | null): boolean {
  return !!user && (user.roles ?? []).includes("super_admin");
}

/** Regular admin or super admin: may open the admin area. */
export function isAdminUser(user: User | undefined | null): boolean {
  const roles = user?.roles ?? [];
  return roles.includes("admin") || roles.includes("super_admin");
}

export function hasPermission(user: User | undefined | null, permission: AdminPermission): boolean {
  return !!user && (user.permissions ?? []).includes(permission);
}

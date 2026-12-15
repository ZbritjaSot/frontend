import type { User } from "@/types";

/** Mirrors backend App\\Modules\\Users\\Enums\\AdminPermission. The API enforces these; the UI only hides what would 403. */
export type AdminPermission =
  | "admins.manage"
  | "owners.set-password"
  | "managers.manage"
  | "audit.view-privileged"
  | "gallery.restore";

export function isSuperAdmin(user: User | undefined | null): boolean {
  return !!user && (user.roles ?? []).includes("super_admin");
}

/** ZbritjaSot employee: posts and reviews flyers for any business, nothing else. Reads no other admin data. */
export function isEmployeeUser(user: User | undefined | null): boolean {
  return !isAdminUser(user) && (user?.roles ?? []).includes("employee");
}

/** Anyone who may open the admin area: admins, super admins and employees. */
export function isStaffUser(user: User | undefined | null): boolean {
  return isAdminUser(user) || isEmployeeUser(user);
}

/** The only admin pages an employee may open. The API refuses everything else. */
export const EMPLOYEE_PATHS = ["/admin/offers", "/admin/create", "/admin/profile", "/admin/password"] as const;

export function employeeMayOpen(pathname: string): boolean {
  return EMPLOYEE_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

/** Regular admin or super admin: may open the admin area. */
export function isAdminUser(user: User | undefined | null): boolean {
  const roles = user?.roles ?? [];
  return roles.includes("admin") || roles.includes("super_admin");
}

export function hasPermission(user: User | undefined | null, permission: AdminPermission): boolean {
  return !!user && (user.permissions ?? []).includes(permission);
}

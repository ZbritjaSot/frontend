import { describe, expect, it } from "vitest";
import { postLoginPath } from "@/features/auth/postLoginPath";
import {
  employeeMayOpen,
  hasPermission,
  isAdminUser,
  isEmployeeUser,
  isStaffUser,
  isSuperAdmin,
} from "@/lib/permissions";
import type { User } from "@/types";

const base = { id: "1", name: "A", email: "a@example.com" };
const admin: User = { ...base, roles: ["admin"], permissions: [] };
const superAdmin: User = {
  ...base,
  roles: ["admin", "super_admin"],
  permissions: ["audit.view-privileged"],
};

describe("permissions", () => {
  it("separates admins from super admins", () => {
    expect(isAdminUser(admin)).toBe(true);
    expect(isSuperAdmin(admin)).toBe(false);
    expect(isSuperAdmin(superAdmin)).toBe(true);
    expect(isAdminUser({ ...base, roles: ["super_admin"] })).toBe(true);
    expect(isAdminUser({ ...base, roles: ["business"] })).toBe(false);
  });

  it("grants only listed permissions", () => {
    expect(hasPermission(admin, "audit.view-privileged")).toBe(false);
    expect(hasPermission(superAdmin, "audit.view-privileged")).toBe(true);
    expect(hasPermission(superAdmin, "admins.manage")).toBe(false);
  });

  it("treats an employee as staff, never as an admin", () => {
    const employee: User = { ...base, roles: ["employee"], permissions: [] };
    expect(isEmployeeUser(employee)).toBe(true);
    expect(isAdminUser(employee)).toBe(false);
    expect(isStaffUser(employee)).toBe(true);
    expect(isEmployeeUser({ ...base, roles: ["employee", "admin"] })).toBe(false);
    expect(isStaffUser({ ...base, roles: ["business"] })).toBe(false);
  });

  it("limits an employee to flyers, offers and their own account", () => {
    expect(employeeMayOpen("/admin/offers")).toBe(true);
    expect(employeeMayOpen("/admin/offers/abc")).toBe(true);
    expect(employeeMayOpen("/admin/create/flyers")).toBe(true);
    expect(employeeMayOpen("/admin/profile")).toBe(true);
    expect(employeeMayOpen("/admin")).toBe(false);
    expect(employeeMayOpen("/admin/subscriptions")).toBe(false);
    expect(employeeMayOpen("/admin/offers-evil")).toBe(false);
    expect(employeeMayOpen("/admin/accounts")).toBe(false);
  });

  it("sends an employee to the review queue after login, and only inside /admin", () => {
    const employee: User = { ...base, roles: ["employee"] };
    expect(postLoginPath(employee)).toBe("/admin/offers");
    expect(postLoginPath(employee, "/admin/create")).toBe("/admin/create");
    expect(postLoginPath(employee, "/biz/offers")).toBe("/admin/offers");
  });

  it("sends a super admin to /admin after login", () => {
    expect(postLoginPath({ ...base, roles: ["super_admin"] })).toBe("/admin");
  });
});

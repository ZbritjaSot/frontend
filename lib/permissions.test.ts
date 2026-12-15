import { describe, expect, it } from "vitest";
import { postLoginPath } from "@/features/auth/postLoginPath";
import { hasPermission, isAdminUser, isSuperAdmin } from "@/lib/permissions";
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

  it("sends a super admin to /admin after login", () => {
    expect(postLoginPath({ ...base, roles: ["super_admin"] })).toBe("/admin");
  });
});

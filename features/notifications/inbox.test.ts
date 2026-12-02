import { describe, expect, it } from "vitest";
import { dashboardPath, inboxTimeLabel, unreadBadge } from "@/features/notifications/inbox";

describe("dashboardPath", () => {
  it("allows admin and business dashboard pages", () => {
    expect(dashboardPath("/admin/offers/0193a5b0-1c2d-7e3f-8a9b-0c1d2e3f4a5b")).toBe("/admin/offers/0193a5b0-1c2d-7e3f-8a9b-0c1d2e3f4a5b");
    expect(dashboardPath("/admin/price-reports")).toBe("/admin/price-reports");
    expect(dashboardPath("/biz")).toBe("/biz");
    expect(dashboardPath("/biz/profile/address")).toBe("/biz/profile/address");
  });

  it("keeps everything else in the inbox", () => {
    expect(dashboardPath(null)).toBeNull();
    expect(dashboardPath("https://evil.example/admin")).toBeNull();
    expect(dashboardPath("//evil.example/admin")).toBeNull();
    expect(dashboardPath("/administrator")).toBeNull();
    expect(dashboardPath("/admin\\..\\x")).toBeNull();
    expect(dashboardPath("/oferta")).toBeNull();
  });
});

describe("inboxTimeLabel", () => {
  const now = new Date(2026, 11, 2, 15, 30);

  it.each([
    [new Date(2026, 11, 2, 15, 29, 40), "tani"],
    [new Date(2026, 11, 2, 15, 5), "25 min më parë"],
    [new Date(2026, 11, 2, 14, 10), "1 orë më parë"],
    [new Date(2026, 11, 1, 22, 0), "dje"],
    [new Date(2026, 10, 28, 9, 0), "28.11"],
  ])("labels %s as %s", (created, label) => {
    expect(inboxTimeLabel(created.toISOString(), now)).toBe(label);
  });
});

describe("unreadBadge", () => {
  it("hides at zero and caps at 9+", () => {
    expect(unreadBadge(0)).toBeNull();
    expect(unreadBadge(3)).toBe("3");
    expect(unreadBadge(12)).toBe("9+");
  });
});

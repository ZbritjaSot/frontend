/** @vitest-environment jsdom */
import { cleanup, render, screen } from "@testing-library/react";
import { createElement, type ComponentType } from "react";
import { afterEach, describe, expect, it } from "vitest";
import {
  AccountSkeleton,
  AddressSkeleton,
  BranchRowsSkeleton,
  DashboardPageSkeleton,
  HoursSkeleton,
  InboxSkeleton,
  ManagersSkeleton,
  NotificationSettingsSkeleton,
  OfferFormSkeleton,
  OfferListSkeleton,
  OfferViewSkeleton,
  ProfileSkeleton,
} from "@/features/biz/dashboardSkeletons";

afterEach(() => {
  cleanup();
});

const skeletons: [string, ComponentType, string][] = [
  ["offers table", OfferListSkeleton, "Duke ngarkuar ofertat"],
  ["offer view", OfferViewSkeleton, "Duke ngarkuar"],
  ["offer form", OfferFormSkeleton, "Duke ngarkuar"],
  ["profile", ProfileSkeleton, "Duke ngarkuar profilin"],
  ["account tab", AccountSkeleton, "Duke ngarkuar profilin"],
  ["hours tab", HoursSkeleton, "Duke ngarkuar orarin"],
  ["branches tab", BranchRowsSkeleton, "Duke ngarkuar degët"],
  ["managers tab", ManagersSkeleton, "Duke ngarkuar menaxherët"],
  ["notifications tab", NotificationSettingsSkeleton, "Duke ngarkuar cilësimet"],
  ["address", AddressSkeleton, "Duke ngarkuar adresën"],
  ["manager gate", DashboardPageSkeleton, "Duke ngarkuar lokacionet"],
  ["inbox", InboxSkeleton, "Duke ngarkuar njoftimet"],
];

describe("business dashboard skeletons", () => {
  it.each(skeletons)("%s announces itself as busy with a readable label", (_name, Skeleton, label) => {
    render(createElement(Skeleton));
    const root = screen.getByRole("status", { name: label });
    expect(root.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText(label)).toBeTruthy();
  });

  it("fills the offers table with enough rows to cover a page", () => {
    render(createElement(OfferListSkeleton));
    expect(screen.getByRole("status").querySelectorAll("li").length).toBeGreaterThanOrEqual(8);
  });

  it("shows the labelled flyers table when asked for flyers", () => {
    render(createElement(OfferListSkeleton, { flyer: true }));
    expect(screen.getByRole("status", { name: "Duke ngarkuar fletushkat" })).toBeTruthy();
  });
});

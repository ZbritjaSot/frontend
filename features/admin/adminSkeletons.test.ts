/** @vitest-environment jsdom */
import { cleanup, render, screen } from "@testing-library/react";
import { createElement, type ComponentType } from "react";
import { afterEach, describe, expect, it } from "vitest";
import {
  AdminAnalyticsSkeleton,
  AdminFormSkeleton,
  AdminGallerySkeleton,
  AdminHomeContentSkeleton,
  AdminHomeSkeleton,
  AdminProfileSkeleton,
  AdminRowsSkeleton,
  AdminSectionsSkeleton,
  AdminShellSkeleton,
  AdminStorePickerSkeleton,
  AdminTableSkeleton,
  LocationPickerSkeleton,
  SubscribersSkeleton,
} from "@/features/admin/adminSkeletons";

afterEach(() => {
  cleanup();
});

const labelled: [string, ComponentType, string][] = [
  ["analytics", AdminAnalyticsSkeleton, "Duke ngarkuar analitikën"],
  ["home", AdminHomeSkeleton, "Duke ngarkuar panelin"],
  ["sections", AdminSectionsSkeleton, "Duke ngarkuar seksionet"],
  ["home content", AdminHomeContentSkeleton, "Duke ngarkuar kryefaqen"],
  ["gallery", AdminGallerySkeleton, "Duke ngarkuar galerinë"],
  ["profile", AdminProfileSkeleton, "Duke ngarkuar profilin"],
  ["store picker", AdminStorePickerSkeleton, "Duke ngarkuar dyqanet"],
  ["location picker", LocationPickerSkeleton, "Duke ngarkuar lokacionet"],
  ["subscribers", SubscribersSkeleton, "Duke ngarkuar abonentët"],
  ["compose form", AdminFormSkeleton, "Duke ngarkuar"],
  ["session check", AdminShellSkeleton, "Duke kontrolluar hyrjen"],
];

describe("admin skeletons", () => {
  it.each(labelled)("%s is busy and readable by screen readers", (_name, Skeleton, label) => {
    render(createElement(Skeleton));
    expect(screen.getByRole("status", { name: label }).getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText(label)).toBeTruthy();
  });

  it("fills a table with the requested rows", () => {
    render(createElement(AdminTableSkeleton, { label: "Duke ngarkuar bizneset", rows: 12 }));
    expect(screen.getByRole("status").querySelectorAll("li")).toHaveLength(12);
  });

  it("can drop the search and pager", () => {
    const { container } = render(
      createElement(AdminTableSkeleton, { label: "x", rows: 2, search: false, pager: false }),
    );
    expect(container.querySelectorAll("[aria-hidden='true']").length).toBeGreaterThan(0);
    expect(container.querySelectorAll("li")).toHaveLength(2);
  });

  it("renders audit-style rows", () => {
    render(createElement(AdminRowsSkeleton, { label: "Duke ngarkuar historikun", rows: 5 }));
    expect(screen.getByRole("status", { name: "Duke ngarkuar historikun" })).toBeTruthy();
  });
});

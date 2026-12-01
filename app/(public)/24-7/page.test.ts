/** @vitest-environment jsdom */
import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import OpenAllHoursPage from "@/app/(public)/24-7/page";
import { fetchOpenAllHoursShops } from "@/features/offers/api";

vi.mock("@/features/offers/api", () => ({
  fetchOpenAllHoursShops: vi.fn(),
  OPEN_ALL_HOURS_PAGE_SIZE: 24,
}));

vi.mock("@/features/public/DiscoverForm", () => ({
  DiscoverForm: () => createElement("form"),
}));

vi.mock("@/features/public/FilterChips", () => ({
  FilterChips: () => null,
}));

vi.mock("@/features/public/CatalogFilters", () => ({
  CatalogFilters: (props: { cities: string[]; cityCounts: Record<string, number>; city?: string; showSort: boolean }) =>
    createElement("div", {
      "data-testid": "city-filter",
      "data-cities": props.cities.join(","),
      "data-counts": JSON.stringify(props.cityCounts),
      "data-city": props.city ?? "",
      "data-sort": String(props.showSort),
    }),
}));

vi.mock("@/features/public/OpenAllHoursDirectory", () => ({
  OpenAllHoursDirectory: (props: { shops: { id: string }[] }) =>
    createElement("div", { "data-testid": "directory" }, String(props.shops.length)),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const cities = [
  { name: "Prishtinë", count: 2 },
  { name: "Prizren", count: 1 },
];

describe("24/7 directory page", () => {
  it("uses the standard city filter, fed only cities that have 24/7 shops, with counts", async () => {
    vi.mocked(fetchOpenAllHoursShops).mockResolvedValue({
      data: [{ id: "shop-1", name: "Market", city: "Prizren", is_open_24_7: true }],
      meta: { current_page: 1, last_page: 1, per_page: 24, total: 1 },
      cities,
    });

    render(await OpenAllHoursPage({ searchParams: Promise.resolve({ city: "Prizren" }) }));

    expect(vi.mocked(fetchOpenAllHoursShops).mock.lastCall?.[0]).toMatchObject({ city: "Prizren" });
    expect(screen.getByRole("heading", { level: 1, name: "24/7 në Prizren" })).toBeTruthy();
    const filter = screen.getByTestId("city-filter");
    expect(filter.getAttribute("data-cities")).toBe("Prishtinë,Prizren");
    expect(JSON.parse(filter.getAttribute("data-counts") ?? "{}")).toEqual({ Prishtinë: 2, Prizren: 1 });
    expect(filter.getAttribute("data-city")).toBe("Prizren");
    expect(filter.getAttribute("data-sort")).toBe("false");
    expect(screen.getByTestId("directory").textContent).toBe("1");
  });

  it("offers a way back when a city has no 24/7 shops", async () => {
    vi.mocked(fetchOpenAllHoursShops).mockResolvedValue({
      data: [],
      meta: { current_page: 1, last_page: 1, per_page: 24, total: 0 },
      cities,
    });

    render(await OpenAllHoursPage({ searchParams: Promise.resolve({ city: "Junik" }) }));

    expect(screen.getByText("Nuk ka dyqane 24/7 në Junik ende.")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Shiko të gjitha dyqanet 24/7" }).getAttribute("href"),
    ).toBe("/24-7");
  });
});

/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CatalogFilters } from "@/features/public/CatalogFilters";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

afterEach(() => {
  cleanup();
});

describe("CatalogFilters city menu", () => {
  it("shows per-city counts when given", () => {
    render(
      createElement(CatalogFilters, {
        basePath: "/24-7",
        cities: ["Prishtinë", "Prizren"],
        cityCounts: { Prishtinë: 2, Prizren: 1 },
        showSort: false,
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: /Qyteti/ }));

    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Të gjitha3",
      "Prishtinë2",
      "Prizren1",
    ]);
  });

  it("keeps plain options without counts elsewhere", () => {
    render(createElement(CatalogFilters, { basePath: "/biznese", cities: ["Pejë"], showSort: false }));
    fireEvent.click(screen.getByRole("button", { name: /Qyteti/ }));

    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Të gjitha", "Pejë"]);
  });
});

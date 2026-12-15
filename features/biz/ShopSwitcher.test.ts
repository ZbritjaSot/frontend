/** @vitest-environment jsdom */
import { createElement } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);
import { ActingShopView } from "@/features/biz/ShopSwitcher";
import type { CompanyShop } from "@/types";

const shops: CompanyShop[] = [
  { id: "a", name: "Viva", city: "Prishtinë", parent_id: null },
  { id: "b", name: "Viva", city: "Pejë", parent_id: "a" },
];

describe("ActingShopView", () => {
  it("offers only the given locations and reports the pick", () => {
    const onSelect = vi.fn();
    render(createElement(ActingShopView, { shops, selectedId: "a", onSelect }));
    fireEvent.click(screen.getByRole("button", { name: /Lokacioni aktiv/ }));
    expect(screen.getAllByRole("option")).toHaveLength(2);
    fireEvent.click(screen.getByRole("option", { name: "Viva · Pejë" }));
    expect(onSelect).toHaveBeenCalledWith("b");
  });

  it("shows a single location as text with no choice", () => {
    render(createElement(ActingShopView, { shops: [shops[1]], selectedId: "b", onSelect: vi.fn() }));
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("Viva · Pejë")).toBeTruthy();
  });

  it("says so when nothing is assigned", () => {
    render(createElement(ActingShopView, { shops: [], selectedId: null, onSelect: vi.fn() }));
    expect(screen.getByText("Nuk ke lokacione të caktuara.")).toBeTruthy();
  });
});

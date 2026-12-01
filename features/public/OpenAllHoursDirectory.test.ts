/** @vitest-environment jsdom */
import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OpenAllHoursCard } from "@/features/public/OpenAllHoursDirectory";

vi.mock("@/features/public/visuals", () => ({
  ShopLogo: () => createElement("span"),
}));

afterEach(() => {
  cleanup();
});

describe("OpenAllHoursCard", () => {
  it("shows the shop, its address, the 24/7 badge and actions, and no offers or flyers", () => {
    render(
      createElement(OpenAllHoursCard, {
        shop: {
          id: "shop-1",
          name: "Interex",
          street: "Rr. Remzi Ademaj",
          city: "Prizren",
          address: "Rr. Remzi Ademaj, Prizren",
          latitude: 42.2,
          longitude: 20.7,
          whatsapp: "38344000111",
          is_open_24_7: true,
          offers: [{ id: "o1", name: "Banane" } as never],
        },
      }),
    );

    expect(screen.getByRole("heading", { name: "Interex" })).toBeTruthy();
    expect(screen.getByText("Rr. Remzi Ademaj")).toBeTruthy();
    expect(screen.getByText("Prizren")).toBeTruthy();
    expect(screen.getByRole("img", { name: "Hapur 24/7" })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Udhëzime/ }).getAttribute("href")).toContain("google.com/maps");
    expect(screen.getByRole("link", { name: /WhatsApp/ }).getAttribute("href")).toBe("https://wa.me/38344000111");
    expect(screen.getByRole("link", { name: /Shiko dyqanin/ }).getAttribute("href")).toBe("/biznese/shop-1");
    expect(screen.queryByText("Banane")).toBeNull();
  });

  it("drops the map and WhatsApp actions when the shop has neither", () => {
    render(createElement(OpenAllHoursCard, { shop: { id: "s2", name: "Market", is_open_24_7: true } }));

    expect(screen.queryByRole("link", { name: /Udhëzime/ })).toBeNull();
    expect(screen.queryByRole("link", { name: /WhatsApp/ })).toBeNull();
  });
});

/** @vitest-environment jsdom */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { writeFavoriteKeys } from "@/lib/favorites";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    onClick,
    className,
    ...rest
  }: {
    href: string;
    children: ReactNode;
    onClick?: () => void;
    className?: string;
  }) => createElement("a", { href, onClick, className, ...rest }, children),
}));

const { SiteHeader } = await import("@/components/chrome/SiteHeader");

function seed(n: number) {
  act(() => {
    writeFavoriteKeys(Array.from({ length: n }, (_, i) => `offer:${i}` as const));
  });
}

afterEach(() => {
  cleanup();
  act(() => writeFavoriteKeys([]));
  window.localStorage.clear();
});

describe("SiteHeader favourites badge", () => {
  it("is hidden at 0 and keeps the plain label", () => {
    render(createElement(SiteHeader));
    expect(screen.queryByTestId("favorites-badge")).toBeNull();
    expect(screen.getByRole("link", { name: "Të preferuarat" })).toBeTruthy();
  });

  it("shows the count, updates live, and includes it in the accessible name", () => {
    render(createElement(SiteHeader));
    seed(3);
    const badge = screen.getByTestId("favorites-badge");
    expect(badge.textContent).toBe("3");
    expect(badge.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByRole("link", { name: "Të preferuarat, 3" })).toBeTruthy();
    seed(0);
    expect(screen.queryByTestId("favorites-badge")).toBeNull();
  });

  it("caps the display at 99+ but keeps the real count in the label", () => {
    render(createElement(SiteHeader));
    seed(100);
    expect(screen.getByTestId("favorites-badge").textContent).toBe("99+");
    expect(screen.getByRole("link", { name: "Të preferuarat, 100" })).toBeTruthy();
    seed(99);
    expect(screen.getByTestId("favorites-badge").textContent).toBe("99");
  });
});

describe("SiteHeader mobile menu", () => {
  it("keeps one Kryesore landmark until the menu opens, and the backdrop closes it", () => {
    render(createElement(SiteHeader));

    expect(screen.getByRole("navigation", { name: "Kryesore" })).toBeTruthy();
    expect(screen.queryByRole("navigation", { name: "Kryesore, mobile" })).toBeNull();

    const toggle = screen.getByRole("button", { name: "Hap menynë" });
    expect(toggle.className).toContain("hover:bg-hover");
    expect(toggle.className).not.toContain("hover:bg-white/10");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(toggle);

    const mobile = screen.getByRole("navigation", { name: "Kryesore, mobile" });
    expect(mobile.id).toBe(screen.getByRole("button", { name: "Mbyll menynë" }).getAttribute("aria-controls"));
    expect(screen.getByRole("button", { name: "Mbyll menynë" }).getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(screen.getByTestId("nav-backdrop"));
    expect(screen.queryByRole("navigation", { name: "Kryesore, mobile" })).toBeNull();
    expect(screen.getByRole("button", { name: "Hap menynë" }).getAttribute("aria-expanded")).toBe("false");
  });
});

describe("SiteHeader navigation", () => {
  it("shows Partners as a plain link and 24/7 as the highlighted pill", () => {
    render(createElement(SiteHeader));
    const desktop = screen.getByRole("navigation", { name: "Kryesore" });
    const links = Array.from(desktop.querySelectorAll("a"));

    expect(links.map((link) => link.textContent?.trim())).toEqual([
      "Ofertat",
      "Fletushkat",
      "Partnerët",
      "24/7",
    ]);
    const partners = links.find((link) => link.getAttribute("href") === "/biznese");
    const openAllHours = links.find((link) => link.getAttribute("href") === "/24-7");
    expect(partners?.className).toContain("border-b-2");
    expect(openAllHours?.className).toContain("rounded-full");
    expect(openAllHours?.querySelector(".partner-dot-pulse")).toBeTruthy();
  });
});

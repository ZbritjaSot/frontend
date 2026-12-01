/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { canGoBackInApp, recordNavigation, startNavHistory } from "@/lib/navHistory";

const back = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ back }) }));

const { BackButton } = await import("@/components/ui/BackButton");

const ORIGIN = "https://www.zbritjasot.com";

beforeEach(() => {
  window.sessionStorage.clear();
  back.mockReset();
});

afterEach(() => {
  cleanup();
});

describe("navHistory", () => {
  it("starts at zero for a visitor who arrived from another site or a link", () => {
    recordNavigation(false);
    startNavHistory("https://google.com/search", ORIGIN);
    expect(canGoBackInApp()).toBe(false);
    startNavHistory("", ORIGIN);
    expect(canGoBackInApp()).toBe(false);
  });

  it("counts in-site pages forward and gives one back per browser back", () => {
    startNavHistory("", ORIGIN);
    recordNavigation(false);
    recordNavigation(false);
    recordNavigation(true);
    expect(canGoBackInApp()).toBe(true);
    recordNavigation(true);
    expect(canGoBackInApp()).toBe(false);
    recordNavigation(true);
    expect(canGoBackInApp()).toBe(false);
  });

  it("keeps the count across an in-site reload", () => {
    recordNavigation(false);
    startNavHistory(`${ORIGIN}/oferta`, ORIGIN);
    expect(canGoBackInApp()).toBe(true);
  });
});

describe("BackButton", () => {
  it("goes back in history when the visitor came from another page of the site", () => {
    recordNavigation(false);
    render(createElement(BackButton, { fallbackHref: "/" }));

    const link = screen.getByRole("link", { name: "Kthehu" });
    expect(fireEvent.click(link)).toBe(false);
    expect(back).toHaveBeenCalledTimes(1);
  });

  it("opens the parent section when there is no in-site page to go back to", () => {
    render(createElement(BackButton, { fallbackHref: "/cilesimet" }));

    const link = screen.getByRole("link", { name: "Kthehu" });
    expect(link.getAttribute("href")).toBe("/cilesimet");
    // Not prevented: the link navigates to the fallback.
    expect(fireEvent.click(link)).toBe(true);
    expect(back).not.toHaveBeenCalled();
  });

  it("leaves modified clicks (new tab) to the browser", () => {
    recordNavigation(false);
    render(createElement(BackButton, { fallbackHref: "/" }));

    fireEvent.click(screen.getByRole("link", { name: "Kthehu" }), { metaKey: true });
    expect(back).not.toHaveBeenCalled();
  });
});

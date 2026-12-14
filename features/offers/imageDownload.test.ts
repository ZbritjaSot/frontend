/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";
import type { OfferBundle } from "@/types";

vi.mock("next/image", () => ({
  default: (props: { alt?: string }) => createElement("img", { alt: props.alt ?? "" }),
}));

const apiFetch = vi.fn(async () => new Blob(["x"], { type: "image/png" }));
vi.mock("@/lib/api", () => ({ apiFetch, validationMessage: (_: unknown, fallback: string) => fallback }));

const { OfferBundleView } = await import("@/features/offers/OfferBundleView");

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const photo = { id: "g1", thumb_url: "https://img.test/t.webp", detail_url: "https://img.test/d.webp" };
const bundle: OfferBundle = {
  id: "b1",
  title: "Java e frutave",
  starts_at: "2026-12-20T10:00:00Z",
  expires_at: "2026-12-30T10:00:00Z",
  status: "pending",
  rejection_reason: null,
  is_standalone: false,
  image: { thumb_url: "https://img.test/ft.webp", detail_url: "https://img.test/fd.webp" },
  items: [
    { id: "i1", name: "Mollë të kuqe", original_price: 200, discounted_price: 150, discount_percent: 25, view_count: 0, image: photo },
    { id: "i2", name: "Pa foto", original_price: 200, discounted_price: 150, discount_percent: 25, view_count: 0, image: null },
  ],
};

function show(imageDownloadPath?: string) {
  render(createElement(ToastProvider, null, createElement(OfferBundleView, { bundle, imageDownloadPath })));
}

describe("image downloads for reviewers", () => {
  it("shows nothing to download outside review screens", () => {
    show();
    expect(screen.queryByRole("button", { name: /Shkarko/ })).toBeNull();
    expect(screen.queryByAltText("Imazhi i fletushkës")).toBeNull();
  });

  it("offers the flyer image and every product that has a photo", () => {
    show("/biz/review/b1");
    expect(screen.getByRole("button", { name: "Shkarko imazhin e fletushkës" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Shkarko foton e Mollë të kuqe" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Shkarko foton e Pa foto" })).toBeNull();
  });

  it("saves the product photo under the product's name", async () => {
    URL.createObjectURL = vi.fn(() => "blob:x");
    URL.revokeObjectURL = vi.fn();
    const saved: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      saved.push(this.download);
    });
    show("/admin/offer-bundles/b1");

    fireEvent.click(screen.getByRole("button", { name: "Shkarko foton e Mollë të kuqe" }));

    await waitFor(() => expect(saved).toEqual(["molle-te-kuqe.png"]));
    expect(apiFetch).toHaveBeenCalledWith("/admin/offer-bundles/b1/items/i1/image/download", {
      auth: true,
      responseType: "blob",
    });
  });
});

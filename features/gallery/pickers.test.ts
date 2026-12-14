/** @vitest-environment jsdom */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createElement, type ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({
  default: (props: { alt?: string }) => createElement("img", { alt: props.alt ?? "" }),
}));

const photo = { id: "p1", title: "Qumësht", thumb_url: "https://img.test/p.jpg", detail_url: "https://img.test/p.jpg" };
const platform = vi.fn(async () => ({ data: [photo] }));
const upload = vi.fn(async () => ({ ...photo, id: "u1" }));

vi.mock("@/features/gallery/api", () => ({
  fetchBizPlatformGallery: platform,
  uploadBizGallery: upload,
  fetchAdminGallery: vi.fn(async () => ({ data: [] })),
  fetchAdminPlatformGallery: vi.fn(async () => ({ data: [] })),
  uploadAdminGallery: vi.fn(),
}));

const { ItemPhoto } = await import("@/features/gallery/ItemPhoto");
const { GalleryMultiPicker } = await import("@/features/gallery/GalleryMultiPicker");

afterEach(cleanup);

function show(element: ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(createElement(QueryClientProvider, { client }, element));
}

function itemPhoto(gallery: "biz" | "manager" | "admin", onPick = vi.fn()) {
  show(
    createElement(ItemPhoto, { name: "Qumësht", gallery, businessId: "b1", onPick, onClear: vi.fn() }),
  );
  fireEvent.click(screen.getByRole("button", { name: "Shto foto" }));
  return onPick;
}

describe("photo sources", () => {
  it.each(["biz", "manager"] as const)("offers %s only an upload and the ZbritjaSot gallery", async (gallery) => {
    const onPick = itemPhoto(gallery);
    expect(screen.getByRole("button", { name: "Shto imazh" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Galeria ime" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Galeria ZbritjaSot" }));
    fireEvent.click(await screen.findByRole("button", { name: /Qumësht/ }));
    expect(onPick).toHaveBeenCalledWith(photo);
  });

  it("picks an uploaded photo and closes, without listing the shop's photos", async () => {
    const onPick = itemPhoto("biz");
    const file = new File(["x"], "qumesht.png", { type: "image/png" });
    fireEvent.change(document.querySelector('input[type="file"]')!, { target: { files: [file] } });
    await waitFor(() => expect(onPick).toHaveBeenCalledWith({ ...photo, id: "u1" }));
    expect(upload).toHaveBeenCalledWith(file, "Qumësht");
    await waitFor(() => expect(screen.queryByRole("button", { name: "Shto imazh" })).toBeNull());
  });

  it("keeps the shop's photos for the admin", () => {
    itemPhoto("admin");
    expect(screen.getByRole("button", { name: "Galeria ime" })).toBeTruthy();
  });

  it("picks several photos from the ZbritjaSot gallery only", async () => {
    show(
      createElement(GalleryMultiPicker, {
        open: true,
        onClose: vi.fn(),
        onConfirm: vi.fn(),
        takenIds: new Set<string>(),
        categoryOptions: [],
      }),
    );
    expect(await screen.findByRole("button", { name: "Qumësht" })).toBeTruthy();
    expect(screen.queryByRole("tab")).toBeNull();
  });
});

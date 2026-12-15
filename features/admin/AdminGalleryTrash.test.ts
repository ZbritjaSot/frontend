/** @vitest-environment jsdom */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({
  default: (props: { alt?: string }) => createElement("img", { alt: props.alt ?? "" }),
}));

const photo = { id: "p1", title: "Qumësht", thumb_url: "https://img.test/p.jpg", detail_url: "https://img.test/p.jpg" };
const list = vi.fn(async () => ({ data: [photo], meta: { current_page: 1, last_page: 1 } }));
const restore = vi.fn(async () => photo);

vi.mock("@/features/gallery/api", () => ({
  fetchAdminTrashedPlatformGallery: list,
  restoreAdminPlatformGallery: restore,
}));

const { AdminGalleryTrash } = await import("@/features/admin/AdminGalleryTrash");

afterEach(cleanup);

describe("AdminGalleryTrash", () => {
  it("lists removed photos and restores one", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      createElement(
        QueryClientProvider,
        { client },
        createElement(AdminGalleryTrash, { open: true, onClose: vi.fn() }),
      ),
    );
    fireEvent.click(await screen.findByRole("button", { name: "Rikthe" }));
    await waitFor(() => expect(restore).toHaveBeenCalledWith("p1"));
  });
});

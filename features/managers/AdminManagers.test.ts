/** @vitest-environment jsdom */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdminManagers } from "@/features/managers/AdminManagers";

afterEach(cleanup);

const apiFetch = vi.fn();
vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api")>()),
  apiFetch: (...args: unknown[]) => apiFetch(...args),
}));

const manager = {
  id: "m1",
  name: "Arta",
  email: "arta@example.com",
  invite_pending: true,
  company: { id: "c1", name: "Viva Fresh" },
  locations: [{ id: "peje", name: "Viva", city: "Pejë", is_main: false }],
};

function show() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(createElement(QueryClientProvider, { client }, createElement(AdminManagers)));
}

beforeEach(() => {
  apiFetch.mockReset();
  apiFetch.mockImplementation(async (path: string, init?: { method?: string }) => {
    if (path.startsWith("/admin/managers?")) {
      return { data: [manager], meta: { total: 1, last_page: 1 } };
    }
    if (path === "/admin/offer-bundles/stores") {
      return { data: [{ id: "c1", name: "Viva Fresh", city: "Prishtinë", parent_id: null }] };
    }
    if (path.endsWith("/company-shops")) {
      return { data: [{ id: "c1", name: "Viva", city: "Prishtinë", parent_id: null }, { id: "peje", name: "Viva", city: "Pejë", parent_id: "c1" }] };
    }
    if (init?.method === "DELETE" || init?.method === "POST") {
      return {};
    }
    return { data: {} };
  });
});

describe("AdminManagers", () => {
  it("lists every manager with the business and locations", async () => {
    show();
    expect(await screen.findByText("Arta")).toBeTruthy();
    expect(screen.getByText("Viva Fresh")).toBeTruthy();
    expect(screen.getByText("Kryesor · Pejë".replace("Kryesor", "Dega"))).toBeTruthy();
    expect(screen.getByText("Pret ftesën")).toBeTruthy();
  });

  it("asks for a business before it invites", async () => {
    show();
    await screen.findByText("Arta");
    fireEvent.click(screen.getByRole("button", { name: /Shto menaxher/ }));
    fireEvent.click(screen.getByRole("button", { name: "Dërgo ftesën" }));
    expect(await screen.findByText("Zgjidh biznesin dhe shkruaj emrin e emailin.")).toBeTruthy();
    expect(apiFetch.mock.calls.some((call) => (call[1] as { method?: string } | undefined)?.method === "POST")).toBe(false);
  });

  it("removes a manager after confirming", async () => {
    show();
    await screen.findByText("Arta");
    fireEvent.click(screen.getByRole("button", { name: "Hiq Arta" }));
    fireEvent.click(await screen.findByRole("button", { name: "Hiq" }));
    await waitFor(() =>
      expect(apiFetch).toHaveBeenCalledWith("/admin/managers/m1", expect.objectContaining({ method: "DELETE" })),
    );
  });

  it("resends a pending invite", async () => {
    show();
    await screen.findByText("Arta");
    fireEvent.click(screen.getByRole("button", { name: "Ridërgo" }));
    await waitFor(() =>
      expect(apiFetch).toHaveBeenCalledWith("/admin/managers/m1/resend-invite", expect.objectContaining({ method: "POST" })),
    );
  });
});

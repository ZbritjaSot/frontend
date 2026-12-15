/** @vitest-environment jsdom */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

afterEach(cleanup);
import { ManagerPanel } from "@/features/managers/ManagerPanel";

const apiFetch = vi.fn();
vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api")>()),
  apiFetch: (...args: unknown[]) => apiFetch(...args),
}));

const shops = [
  { id: "main", name: "Viva", city: "Prishtinë", parent_id: null, address: "Rr. A" },
  { id: "peje", name: "Viva", city: "Pejë", parent_id: "main", address: "Rr. B" },
];

function show() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(createElement(QueryClientProvider, { client }, createElement(ManagerPanel)));
}

beforeEach(() => {
  apiFetch.mockReset();
  apiFetch.mockImplementation(async (path: string, init?: { method?: string; body?: string }) => {
    if (path === "/biz/managers" && (init?.method ?? "GET") === "GET") {
      return {
        data: [
          {
            id: "m1",
            name: "Arta",
            email: "arta@example.com",
            invite_pending: true,
            locations: [{ id: "peje", name: "Viva", city: "Pejë", is_main: false }],
          },
        ],
      };
    }
    if (path === "/biz/company-shops") {
      return { data: shops };
    }
    return { data: {} };
  });
});

describe("ManagerPanel", () => {
  it("lists managers with their locations and a pending invite", async () => {
    show();
    expect(await screen.findByText("Arta")).toBeTruthy();
    expect(screen.getByText("arta@example.com")).toBeTruthy();
    expect(screen.getByText("Dega · Pejë")).toBeTruthy();
    expect(screen.getByText("Pret ftesën")).toBeTruthy();
  });

  it("asks for a location before sending an invite, then sends the chosen ones", async () => {
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Fto menaxher" }));
    fireEvent.change(screen.getByLabelText("Emri"), { target: { value: "Besa" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "besa@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Dërgo ftesën" }));
    expect(await screen.findByText("Zgjidh të paktën një lokacion.")).toBeTruthy();

    fireEvent.click(screen.getByRole("checkbox", { name: /Dyqani kryesor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Dërgo ftesën" }));
    await waitFor(() =>
      expect(apiFetch).toHaveBeenCalledWith(
        "/biz/managers",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ name: "Besa", email: "besa@example.com", location_ids: ["main"] }),
        }),
      ),
    );
  });
});

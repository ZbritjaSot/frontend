/** @vitest-environment jsdom */
import { cleanup, render, screen } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";

const pending = vi.hoisted(() => vi.fn());
const me = vi.hoisted(() => ({ current: { id: "u-admin", roles: ["admin"] } as { id: string; roles: string[] } }));

vi.mock("@/hooks/useAuth", () => ({ useMe: () => ({ data: me.current }) }));

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) =>
    createElement("a", { href, ...rest }, children),
}));

vi.mock("@/hooks/useAdminOffers", () => ({
  usePendingOffers: (...args: unknown[]) => pending(...args),
  useApproveOffer: () => ({ isPending: false, isError: false, error: null, reset: vi.fn(), mutate: vi.fn() }),
}));

const { AdminPendingOffers } = await import("@/features/admin/AdminPendingOffers");

afterEach(() => {
  cleanup();
  pending.mockReset();
  me.current = { id: "u-admin", roles: ["admin"] };
});

describe("AdminPendingOffers rows below md", () => {
  it("labels each meta value, keeps desktop subgrid classes and the action names", () => {
    pending.mockReturnValue({
      data: {
        data: [
          {
            id: "b1",
            title: "Fletushka verore",
            starts_at: "2026-11-22T10:00:00Z",
            expires_at: "2026-11-30T10:00:00Z",
            status: "pending",
            rejection_reason: null,
            items_count: 3,
            business: { id: "s1", name: "Dyqani Një" },
          },
        ],
        meta: { last_page: 1, total: 1 },
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    render(
      createElement(
        ToastProvider,
        null,
        createElement(AdminPendingOffers, { query: "", onQueryChange: () => {}, q: "", page: 1, onPageChange: () => {} }),
      ),
    );

    const row = screen.getAllByRole("listitem").find((li) => li.className.includes("md:grid-cols-subgrid") && li.querySelector("a"));
    expect(row).toBeTruthy();
    expect(row!.className).toContain("col-span-6 grid items-center gap-3 border-b border-line px-4 py-3 last:border-b-0 md:grid-cols-subgrid md:gap-x-4");
    expect(row!.className).toContain("max-md:flex-wrap");

    for (const label of ["Biznesi:", "Produkte:", "Skadon:"]) {
      expect(screen.getByText(label).className).toContain("md:hidden");
    }
    // Single DOM: one approve button, one view link, no duplicated aria-labels.
    expect(screen.getAllByRole("button", { name: "Aprovo Fletushka verore" })).toHaveLength(1);
    expect(screen.getAllByRole("link", { name: "Shiko Fletushka verore" })).toHaveLength(1);
  });

  it("hides Aprovo on an employee's own flyer but keeps it on a colleague's", () => {
    me.current = { id: "emp-1", roles: ["employee"] };
    const bundle = (id: string, title: string, createdBy: string) => ({
      id,
      title,
      starts_at: "2026-11-22T10:00:00Z",
      expires_at: "2026-11-30T10:00:00Z",
      status: "pending",
      rejection_reason: null,
      items_count: 1,
      created_by: createdBy,
      business: { id: "s1", name: "Dyqani Një" },
    });
    pending.mockReturnValue({
      data: { data: [bundle("b1", "E imja", "emp-1"), bundle("b2", "E kolegut", "emp-2")], meta: { last_page: 1, total: 2 } },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    render(
      createElement(
        ToastProvider,
        null,
        createElement(AdminPendingOffers, { query: "", onQueryChange: () => {}, q: "", page: 1, onPageChange: () => {} }),
      ),
    );

    expect(screen.queryByRole("button", { name: "Aprovo E imja" })).toBeNull();
    expect(screen.getByText("Pret një koleg")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Aprovo E kolegut" })).toBeTruthy();
  });
});

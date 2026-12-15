/** @vitest-environment jsdom */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdminAccounts } from "@/features/admin/AdminAccounts";

afterEach(cleanup);

const apiFetch = vi.fn();
vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api")>()),
  apiFetch: (...args: unknown[]) => apiFetch(...args),
}));
vi.mock("@/hooks/useAuth", () => ({ useMe: () => ({ data: { id: "me" } }) }));

function show(kind: "admins" | "employees") {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(createElement(QueryClientProvider, { client }, createElement(AdminAccounts, { kind })));
}

beforeEach(() => {
  apiFetch.mockReset();
  apiFetch.mockImplementation(async (path: string, init?: { method?: string }) => {
    if (init?.method === "POST") {
      return { data: { id: "n", name: "Era", email: "era@example.com", is_super_admin: false, must_change_password: true } };
    }
    return {
      data: [{ id: "e1", name: "Besa", email: "besa@example.com", is_super_admin: false, must_change_password: false }],
      meta: { total: 1, last_page: 1 },
    };
  });
});

describe("AdminAccounts as the employees list", () => {
  it("lists employees from their own endpoint with their own wording", async () => {
    show("employees");
    expect(await screen.findByText("Besa")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Staf" })).toBeTruthy();
    expect(screen.getAllByText("Staf")).toHaveLength(2);
    expect(apiFetch.mock.calls[0][0]).toContain("/admin/employees?");
  });

  it("invites an employee through the employees endpoint", async () => {
    show("employees");
    await screen.findByText("Besa");
    fireEvent.click(screen.getByRole("button", { name: /Shto anëtar stafi/ }));
    fireEvent.change(screen.getByLabelText("Emri"), { target: { value: "Era" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "era@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Krijo llogarinë" }));
    await waitFor(() =>
      expect(apiFetch).toHaveBeenCalledWith("/admin/employees", expect.objectContaining({ method: "POST" })),
    );
  });

  it("still lists administrators from the accounts endpoint", async () => {
    show("admins");
    await screen.findByText("Besa");
    expect(apiFetch.mock.calls[0][0]).toContain("/admin/accounts?");
  });
});

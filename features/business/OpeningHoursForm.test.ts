/** @vitest-environment jsdom */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OpeningHoursForm } from "@/features/business/OpeningHoursForm";
import { fetchOpeningHours, saveOpeningHours } from "@/features/business/hoursApi";
import type { OpeningHours } from "@/types";

vi.mock("@/features/business/hoursApi", () => ({
  fetchOpeningHours: vi.fn(),
  saveOpeningHours: vi.fn(),
  openingHoursQueryKey: (id: string | null) => ["hours", id ?? "me"],
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const week = [1, 2, 3, 4, 5, 6, 7].map((weekday) => ({
  weekday,
  is_closed: weekday === 7,
  opens_at: weekday === 7 ? null : "08:00",
  closes_at: weekday === 7 ? null : "22:00",
}));

function renderForm(hours: OpeningHours) {
  vi.mocked(fetchOpeningHours).mockResolvedValue(hours);
  vi.mocked(saveOpeningHours).mockImplementation(async (_id, body) => ({
    business_id: hours.business_id,
    is_open_24_7: body.is_open_24_7,
    open_now: true,
    opening_hours: body.days,
  }));
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(createElement(QueryClientProvider, { client }, createElement(OpeningHoursForm, { businessId: null })));
}

describe("OpeningHoursForm", () => {
  it("summarises the week, and only shows the save bar after a change", async () => {
    renderForm({ business_id: "b1", is_open_24_7: false, open_now: true, opening_hours: week });

    expect((await screen.findByTestId("hours-summary")).textContent).toBe("Hën–Sht 08:00–22:00 · Die mbyllur");
    expect(screen.queryByRole("button", { name: "Ruaj orarin" })).toBeNull();

    const friday = within(screen.getByTestId("hours-day-5"));
    const opens = friday.getByLabelText("E premte: hapet");
    fireEvent.change(opens, { target: { value: "18" } });
    expect((opens as HTMLInputElement).value).toBe("18:");
    fireEvent.change(opens, { target: { value: "18:00" } });
    const closes = friday.getByLabelText("E premte: mbyllet");
    fireEvent.change(closes, { target: { value: "6" } });
    expect((closes as HTMLInputElement).value).toBe("6:");
    fireEvent.blur(closes);
    expect((closes as HTMLInputElement).value).toBe("06:00");

    expect(friday.getByText("të nesërmen")).toBeTruthy();
    expect(within(screen.getByTestId("hours-day-6")).getByTestId("timeline-spill")).toBeTruthy();
    expect(screen.getByTestId("hours-summary").textContent).toContain("Pre 18:00–06:00 (të nesërmen)");

    fireEvent.click(screen.getByRole("button", { name: "Anulo" }));
    expect(screen.getByTestId("hours-summary").textContent).toBe("Hën–Sht 08:00–22:00 · Die mbyllur");
  });

  it("flags a day that opens and closes at the same time", async () => {
    renderForm({ business_id: "b1", is_open_24_7: false, open_now: true, opening_hours: week });
    await screen.findByTestId("hours-summary");

    fireEvent.change(screen.getByLabelText("E hënë: mbyllet"), { target: { value: "0800" } });

    expect(within(screen.getByTestId("hours-day-1")).getByRole("alert").textContent).toContain("s’mund të jenë njëjtë");
    expect((screen.getByRole("button", { name: "Ruaj orarin" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("applies presets and copies a day to the whole week, then saves", async () => {
    renderForm({ business_id: "b1", is_open_24_7: false, open_now: true, opening_hours: week });
    await screen.findByTestId("hours-summary");

    fireEvent.click(screen.getByRole("button", { name: "Ditët e punës 08–16" }));
    expect(screen.getByTestId("hours-summary").textContent).toBe("Hën–Pre 08:00–16:00 · Sht–Die mbyllur");

    fireEvent.click(screen.getByRole("switch", { name: "E diel: mbyllur" }));
    fireEvent.click(screen.getByRole("button", { name: "Kopjo orarin e diel në të gjitha ditët" }));
    expect(screen.getByTestId("hours-summary").textContent).toBe("Hën–Die 08:00–22:00");

    fireEvent.click(screen.getByRole("button", { name: "Ruaj orarin" }));
    await waitFor(() => expect(saveOpeningHours).toHaveBeenCalled());
    const body = vi.mocked(saveOpeningHours).mock.calls[0]![1];
    expect(body.is_open_24_7).toBe(false);
    expect(body.days).toHaveLength(7);
    expect(body.days.every((day) => day.opens_at === "08:00" && day.closes_at === "22:00")).toBe(true);
    expect(await screen.findByText("Orari u ruajt.")).toBeTruthy();
  });

  it("starts an empty shop from a preset, and keeps the week when 24/7 is on", async () => {
    renderForm({ business_id: "b1", is_open_24_7: false, open_now: null, opening_hours: [] });

    expect(await screen.findByText("Ende pa orar")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Hën–Sht, e diel mbyllur" }));
    fireEvent.click(screen.getByRole("switch", { name: /Hapur 24\/7/ }));
    expect(screen.getByText(/Orari javor ruhet/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Ruaj orarin" }));
    await waitFor(() => expect(saveOpeningHours).toHaveBeenCalled());
    const body = vi.mocked(saveOpeningHours).mock.calls[0]![1];
    expect(body.is_open_24_7).toBe(true);
    expect(body.days).toHaveLength(7);
  });
});

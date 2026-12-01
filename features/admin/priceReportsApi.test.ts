import { describe, expect, it } from "vitest";
import { contactMailHref, type ReportedOffer } from "@/features/admin/priceReportsApi";

const offer: ReportedOffer = {
  id: "o1",
  name: "Qumësht 1L",
  original_price: 150,
  discounted_price: 99,
  discount_percent: 34,
  image: null,
  bundle: null,
  business: {
    id: "b1",
    name: "Market Lira",
    city: "Prishtinë",
    contact: { name: "Lira", email: "lira@shop.example", whatsapp: null },
  },
  open_reports_count: 2,
  reports_count: 3,
  latest_report_at: null,
};

describe("contactMailHref", () => {
  it("prefills the subject, link and open report quotes", () => {
    const href = contactMailHref(offer, "https://zbritjasot.com/offers/o1", [
      { id: "r1", message: "Në raft 1.50 €", status: "open", created_at: "", resolved_at: null },
      { id: "r2", message: "E vjetër", status: "resolved", created_at: "", resolved_at: null },
    ]);
    expect(href).toMatch(/^mailto:lira@shop\.example\?subject=/);
    const body = decodeURIComponent(href!.split("body=")[1]);
    expect(body).toContain("Kemi marrë 2 raportime");
    expect(body).toContain('- "Në raft 1.50 €"');
    expect(body).not.toContain("E vjetër");
    expect(body).toContain("https://zbritjasot.com/offers/o1");
  });

  it("returns null when the shop has no email", () => {
    expect(
      contactMailHref({ ...offer, business: { ...offer.business!, contact: { name: null, email: null, whatsapp: null } } }, "x"),
    ).toBeNull();
  });
});

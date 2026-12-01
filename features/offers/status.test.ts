import { describe, expect, it } from "vitest";
import {
  canEditOffer,
  canHideOffer,
  canSubmitOffer,
} from "@/features/offers/status";
import type { OfferStatus } from "@/types";

const statuses: OfferStatus[] = [
  "draft",
  "pending",
  "approved",
  "taken_down",
  "expired",
];

describe("offer status rules", () => {
  it("allows edits and submission only for a draft", () => {
    for (const status of statuses) {
      expect(canEditOffer(status)).toBe(status === "draft");
      expect(canSubmitOffer(status)).toBe(status === "draft");
    }
  });

  it("lets a business hide anything not already hidden — there is no business delete", () => {
    expect(canHideOffer({ hidden_at: null })).toBe(true);
    expect(canHideOffer({})).toBe(true);
    expect(canHideOffer({ hidden_at: "2026-12-01T12:00:00Z" })).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { FLYER_TONES, flyerDiscountLabel, flyerTone } from "@/features/public/flyerLook";

describe("flyerTone", () => {
  it("is stable per shop and comes from the palette", () => {
    expect(flyerTone("shop-1")).toBe(flyerTone("shop-1"));
    expect(FLYER_TONES).toContain(flyerTone("shop-2"));
  });
});

describe("flyerDiscountLabel", () => {
  it("shows one discount plainly and mixed discounts as a ceiling", () => {
    expect(flyerDiscountLabel({ discount_percents: [30, 30] })).toBe("-30%");
    expect(flyerDiscountLabel({ discount_percents: [10, 60, 35] })).toBe("deri -60%");
    expect(flyerDiscountLabel({ lead_discount_percent: 25 })).toBe("-25%");
  });

  it("shows nothing without a discount", () => {
    expect(flyerDiscountLabel({ lead_discount_percent: null, discount_percents: [] })).toBeNull();
  });
});

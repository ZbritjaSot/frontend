import { describe, expect, it } from "vitest";
import {
  CAMPAIGN_CARD_IMAGE_SIZES,
  CAMPAIGN_GRID_COLUMNS,
  CAMPAIGN_HOME_GRID_COLUMNS,
  campaignGridClass,
} from "@/features/public/campaignGrid";

describe("campaign grid", () => {
  it("shows two portrait flyers across on phones and up to five on wide screens", () => {
    expect(CAMPAIGN_GRID_COLUMNS).toBe("grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5");
    expect(campaignGridClass(CAMPAIGN_GRID_COLUMNS)).toContain(CAMPAIGN_GRID_COLUMNS);
  });

  it("keeps the homepage five across, so its fifteen flyers make three full rows", () => {
    expect(CAMPAIGN_HOME_GRID_COLUMNS).toBe("grid-cols-2 sm:grid-cols-3 lg:grid-cols-5");
  });

  it("requests an image size that matches the columns", () => {
    expect(CAMPAIGN_CARD_IMAGE_SIZES).toContain("45vw");
    expect(CAMPAIGN_CARD_IMAGE_SIZES).toContain("230px");
  });
});

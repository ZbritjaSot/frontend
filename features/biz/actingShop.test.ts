/** @vitest-environment jsdom */
import { beforeEach, describe, expect, it } from "vitest";
import { clearActingShopId, readActingShopId, writeActingShopId } from "@/features/biz/actingShop";

const ID = "0b1f6c2e-3a4d-4c8e-9f10-1234567890ab";

beforeEach(() => {
  clearActingShopId();
});

describe("actingShop", () => {
  it("stores and clears the chosen location", () => {
    writeActingShopId(ID);
    expect(readActingShopId()).toBe(ID);
    clearActingShopId();
    expect(readActingShopId()).toBeNull();
  });

  it("ignores anything that is not a UUID", () => {
    window.localStorage.setItem("zbritjasot.actingShop", "1; DROP TABLE");
    expect(readActingShopId()).toBeNull();
  });
});

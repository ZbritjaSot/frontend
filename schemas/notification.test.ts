import { describe, expect, it } from "vitest";
import {
  completeAudience,
  confirmsSendToAll,
  linkPath,
  notificationComposeSchema,
  scheduleError,
} from "@/schemas/notification";

const valid = {
  title: "Zbritje të reja",
  body: "Shiko ofertat e javës.",
  audience: { type: "all_devices" as const, platform: null },
};

function firstError(input: unknown): string | undefined {
  const parsed = notificationComposeSchema.safeParse(input);
  return parsed.success ? undefined : parsed.error.issues[0]?.message;
}

describe("notificationComposeSchema", () => {
  it("accepts a short message and trims it", () => {
    const parsed = notificationComposeSchema.parse({ ...valid, title: "  Zbritje të reja  " });
    expect(parsed.title).toBe("Zbritje të reja");
  });

  it("mirrors the API limits on title and body", () => {
    expect(firstError({ ...valid, title: "  " })).toBe("Shkruaj titullin.");
    expect(firstError({ ...valid, title: "a".repeat(66) })).toBe("Titulli mund të ketë deri në 65 shkronja.");
    expect(firstError({ ...valid, body: "a".repeat(179) })).toBe("Teksti mund të ketë deri në 178 shkronja.");
  });

  it("requires at least one city or shop for targeted audiences", () => {
    expect(firstError({ ...valid, audience: { type: "devices_in_cities", city_ids: [] } })).toBe("Zgjidh të paktën një qytet.");
    expect(firstError({ ...valid, audience: { type: "shop_followers", business_ids: [] } })).toBe("Zgjidh të paktën një dyqan.");
  });
});

describe("completeAudience", () => {
  it("returns null until a targeted audience has a target", () => {
    expect(completeAudience({ type: "devices_in_cities", city_ids: [] })).toBeNull();
    expect(completeAudience({ type: "devices_in_cities", city_ids: ["c1"] })).toEqual({ type: "devices_in_cities", city_ids: ["c1"] });
  });
});

describe("scheduleError", () => {
  const now = new Date(2026, 11, 2, 12, 0);

  it("needs a time at least 5 minutes ahead and at most 30 days ahead", () => {
    expect(scheduleError("", now)).toBe("Zgjidh datën dhe orën.");
    expect(scheduleError("2026-12-02T12:03", now)).toBe("Planifikoje të paktën 5 minuta më vonë.");
    expect(scheduleError("2027-01-15T12:00", now)).toBe("Mund të planifikosh deri në 30 ditë përpara.");
    expect(scheduleError("2026-12-02T18:00", now)).toBeNull();
  });
});

describe("confirmsSendToAll", () => {
  it("accepts the word in any case", () => {
    expect(confirmsSendToAll("dërgo")).toBe(true);
    expect(confirmsSendToAll(" DËRGO ")).toBe(true);
    expect(confirmsSendToAll("dergo")).toBe(false);
  });
});

describe("linkPath", () => {
  it("builds the app paths the API accepts", () => {
    expect(linkPath({ kind: "none" })).toBeNull();
    expect(linkPath({ kind: "offers" })).toBe("/oferta");
    expect(linkPath({ kind: "offer", id: "o1", title: "", detail: "" })).toBe("/offers/o1");
    expect(linkPath({ kind: "bundle", id: "b1", title: "", detail: "" })).toBe("/dosje/b1");
    expect(linkPath({ kind: "business", id: "s1", title: "", detail: "" })).toBe("/biznese/s1");
  });
});

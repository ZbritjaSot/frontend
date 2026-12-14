import { describe, expect, it } from "vitest";
import { flyerImageFileError } from "@/features/offers/flyerImageFile";

const jpeg = { name: "flyer.jpg", type: "image/jpeg", size: 200_000 };

describe("flyerImageFileError", () => {
  it("accepts a portrait photo at the recommended size", () => {
    expect(flyerImageFileError(jpeg, { width: 1414, height: 2000 })).toBeNull();
  });

  it("rejects a file that is not a photo", () => {
    expect(flyerImageFileError({ name: "notes.txt", type: "text/plain", size: 20 })).toMatch(/JPEG/);
  });

  it("rejects a file over 8 MB", () => {
    expect(flyerImageFileError({ ...jpeg, size: 9 * 1024 * 1024 }, { width: 1414, height: 2000 })).toMatch(/8 MB/);
  });

  it("rejects a landscape photo", () => {
    expect(flyerImageFileError(jpeg, { width: 1920, height: 1080 })).toMatch(/vertikale/);
  });

  it("rejects a photo below 900 × 1273", () => {
    expect(flyerImageFileError(jpeg, { width: 800, height: 1131 })).toMatch(/900/);
  });
});

import { describe, expect, it } from "vitest";
import { priceReportSchema } from "@/schemas/priceReport";

function firstError(message: string): string | undefined {
  const parsed = priceReportSchema.safeParse({ message });
  return parsed.success ? undefined : parsed.error.issues[0]?.message;
}

describe("priceReportSchema", () => {
  it("accepts a plain explanation and trims it", () => {
    const parsed = priceReportSchema.parse({ message: "  Në raft kushton 1.50 €  " });
    expect(parsed.message).toBe("Në raft kushton 1.50 €");
  });

  it("rejects empty, short, long and linked messages", () => {
    expect(firstError("   ")).toBe("Shkruaj çfarë nuk shkon me çmimin.");
    expect(firstError("gabim")).toBe("Shkruaj të paktën 10 shkronja.");
    expect(firstError("a".repeat(501))).toBe("Mesazhi mund të ketë deri në 500 shkronja.");
    expect(firstError("Shiko www.spam.example tani")).toBe("Mesazhi nuk mund të përmbajë lidhje.");
  });
});

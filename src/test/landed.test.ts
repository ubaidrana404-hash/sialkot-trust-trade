import { describe, expect, it } from "vitest";
import { landedQuote } from "@/lib/kitflow-data";
describe("landedQuote", () => {
  it("adds freight per piece and 12% duty on the subtotal", () => {
    const q = landedQuote(10, 1, "bulk-air"); // 10 + 4.2 = 14.2, duty 1.704
    expect(q.landedPerPc).toBeCloseTo(15.904, 3);
    expect(q.total).toBeCloseTo(15.904 * 500, 2);
  });
});

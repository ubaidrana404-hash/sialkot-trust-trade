import { describe, expect, it } from "vitest";
import { calcMargin } from "@/lib/kitflow-data";
describe("calcMargin", () => {
  it("adds per-piece costs times qty plus freight, margin on revenue", () => {
    const r = calcMargin({ qty: 500, fabricPerPc: 5, cmtPerPc: 2, printPerPc: 1, freightTotal: 1000, sellPerPc: 12 });
    expect(r.cost).toBe(5000);
    expect(r.revenue).toBe(6000);
    expect(r.marginPct).toBeCloseTo(16.67, 1);
  });
});

import { describe, expect, it } from "vitest";
import { closestGarmentView, normalizeGarmentAngle } from "@/lib/garment-views";

describe("garment view rotation", () => {
  it("selects the nearest preset view as the angle moves", () => {
    expect(closestGarmentView(44)).toBe("Front");
    expect(closestGarmentView(46)).toBe("Right Sleeve");
    expect(closestGarmentView(134)).toBe("Right Sleeve");
    expect(closestGarmentView(136)).toBe("Back");
    expect(closestGarmentView(224)).toBe("Back");
    expect(closestGarmentView(226)).toBe("Left Sleeve");
    expect(closestGarmentView(314)).toBe("Left Sleeve");
    expect(closestGarmentView(316)).toBe("Front");
  });

  it("normalizes angles across the 360-degree boundary", () => {
    expect(normalizeGarmentAngle(-90)).toBe(270);
    expect(closestGarmentView(450)).toBe("Right Sleeve");
    expect(closestGarmentView(359)).toBe("Front");
  });
});

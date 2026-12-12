import { describe, expect, it } from "vitest";
import { closestGarmentView, normalizeGarmentAngle } from "@/lib/garment-views";

describe("garment view rotation", () => {
  it("selects the nearest preset view as the angle moves", () => {
    expect(closestGarmentView(10)).toBe("Front");
    expect(closestGarmentView(35)).toBe("Right Sleeve");
    expect(closestGarmentView(60)).toBe("Right Sleeve");
    expect(closestGarmentView(80)).toBe("Right Side");
    expect(closestGarmentView(120)).toBe("Right Side");
    expect(closestGarmentView(150)).toBe("Back");
    expect(closestGarmentView(210)).toBe("Back");
    expect(closestGarmentView(240)).toBe("Left Side");
    expect(closestGarmentView(285)).toBe("Left Side");
    expect(closestGarmentView(300)).toBe("Left Sleeve");
    expect(closestGarmentView(330)).toBe("Left Sleeve");
    expect(closestGarmentView(359)).toBe("Front");
  });

  it("normalizes angles across the 360-degree boundary", () => {
    expect(normalizeGarmentAngle(-90)).toBe(270);
    expect(closestGarmentView(450)).toBe("Right Side");
    expect(closestGarmentView(359)).toBe("Front");
  });
});

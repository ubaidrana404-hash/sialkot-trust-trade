import { describe, expect, it } from "vitest";
import { parseTechPackText } from "@/lib/tech-pack-pdf";

describe("parseTechPackText", () => {
  it("extracts garment, fabric, Pantone, size quantities and factory notes", () => {
    const parsed = parseTechPackText(
      [
        "Garment Type: T-Shirt",
        "Fabric: 140 GSM Polyester Interlock",
        "Color: Navy, Pantone 289 C",
        "Measurements: chest 52 cm, body length 70 cm, sleeve length 24 cm",
        "Size breakdown: S: 12 M: 24 L: 18 XL: 8",
        "Embroidery placement: Left chest",
        "Stitching: 4-needle overlock, 12 SPI; coverstitch hem",
      ].join("\n"),
      "buyer-tech-pack.pdf",
    );

    expect(parsed.sourceFile).toBe("buyer-tech-pack.pdf");
    expect(parsed.garmentType).toBe("T-Shirt");
    expect(parsed.fabric).toContain("Polyester Interlock");
    expect(parsed.gsm).toBe("140 GSM");
    expect(parsed.colors).toEqual(["Color: Navy, Pantone 289 C"]);
    expect(parsed.measurements).toEqual([
      "Measurements: chest 52 cm, body length 70 cm, sleeve length 24 cm",
    ]);
    expect(parsed.sizeBreakdown).toEqual({ S: 12, M: 24, L: 18, XL: 8 });
    expect(parsed.placements).toEqual(["Embroidery placement: Left chest"]);
    expect(parsed.instructions).toEqual(["Stitching: 4-needle overlock, 12 SPI; coverstitch hem"]);
  });

  it("normalizes 2XL and aggregates repeated size quantities", () => {
    const parsed = parseTechPackText("Sizes: 2XL: 3, 2XL: 2, XXL: 1");

    expect(parsed.sizeBreakdown).toEqual({ XXL: 6 });
    expect(parsed.garmentType).toBeNull();
    expect(parsed.gsm).toBeNull();
  });
});

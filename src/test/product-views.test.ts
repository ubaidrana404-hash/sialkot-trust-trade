import { describe, expect, it } from "vitest";
import { products } from "@/lib/kitflow-data";
import { getProductViews, isGarmentProductId } from "@/lib/product-views";

describe("B2B product mockup catalog", () => {
  it("provides 17 uniquely selectable product mockups across all three categories", () => {
    expect(products).toHaveLength(17);
    expect(new Set(products.map((product) => product.garmentId)).size).toBe(17);
    expect(new Set(products.map((product) => product.category))).toEqual(
      new Set(["Clothing", "Sportswear", "Leather"]),
    );
    expect(products.every((product) => isGarmentProductId(product.garmentId))).toBe(true);
  });

  it("only exposes sleeve views for products that have sleeves", () => {
    expect(getProductViews("hoodie")).toContain("Left Sleeve");
    expect(getProductViews("boxing-gloves")).not.toContain("Left Sleeve");
    expect(getProductViews("duffel")).not.toContain("Right Sleeve");
  });
});

import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { createElement } from "react";
import { ProductThumbnail } from "@/components/portal-ui";
import { products } from "@/lib/kitflow-data";
import { getProductViews, isGarmentProductId } from "@/lib/product-views";
import { getProductPhotography, getProductPhotographyCount } from "@/lib/product-photography";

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

  it("provides localizable photo references for every catalog product", () => {
    for (const product of products) {
      const photo = getProductPhotography(product.garmentId);
      expect(photo.src).toMatch(/^https:\/\/images\.unsplash\.com\/photo-/);
      expect(photo.alt.length).toBeGreaterThan(0);
    }
    expect(getProductPhotographyCount()).toBeGreaterThanOrEqual(8);
  });

  it("renders a photographic catalog thumbnail instead of the technical SVG", () => {
    const { container } = render(createElement(ProductThumbnail, { productId: "p1" }));

    expect(
      screen.getByRole("img", { name: "Gray fleece hoodie photographed from the back" }),
    ).toHaveAttribute("src", getProductPhotography("hoodie").src);
    expect(container.querySelector("svg")).toBeNull();
  });
});

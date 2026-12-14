import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { createElement } from "react";
import { ProductThumbnail } from "@/components/portal-ui";
import { products } from "@/lib/kitflow-data";
import { getProductViews, isGarmentProductId } from "@/lib/product-views";
import { getProductPhotography, getProductPhotographyCount } from "@/lib/product-photography";

describe("B2B product mockup catalog", () => {
  it("provides 31 uniquely selectable product styles across all three categories", () => {
    expect(products).toHaveLength(31);
    expect(new Set(products.map((product) => product.garmentId)).size).toBe(31);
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

  it("only assigns distinct reference photography where an asset is available", () => {
    const assignedPhotos = products.flatMap((product) => {
      const photo = getProductPhotography(product.garmentId);
      if (!photo) return [];
      expect(photo.src).toMatch(/^https:\/\/images\.unsplash\.com\/photo-/);
      expect(photo.alt.length).toBeGreaterThan(0);
      return [photo.src];
    });
    expect(new Set(assignedPhotos).size).toBe(assignedPhotos.length);
    expect(getProductPhotographyCount()).toBe(assignedPhotos.length);
    expect(assignedPhotos.length).toBeLessThan(products.length);
  });

  it("renders a photographic catalog thumbnail instead of the technical SVG", () => {
    const { container } = render(createElement(ProductThumbnail, { productId: "p1" }));
    const hoodiePhoto = getProductPhotography("hoodie");

    expect(
      screen.getByRole("img", { name: "Gray fleece hoodie photographed from the back" }),
    ).toHaveAttribute("src", hoodiePhoto?.src);
    expect(container.querySelector("svg")).toBeNull();
  });

  it("shows a clear pending-photo placeholder when a product has no studio asset", () => {
    render(createElement(ProductThumbnail, { productId: "p30" }));

    expect(
      screen.getByRole("img", { name: "Studio photo pending for Weightlifting Belt" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Studio photo pending")).toBeInTheDocument();
  });
});

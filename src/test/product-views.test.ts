import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { createElement } from "react";
import { ProductThumbnail } from "@/components/portal-ui";
import { products } from "@/lib/kitflow-data";
import { getProductViews, isGarmentProductId } from "@/lib/product-views";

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
    expect(getProductViews("hoodie")).toEqual(["Front", "Back", "Left Sleeve", "Right Sleeve"]);
    expect(getProductViews("boxing-gloves")).toEqual(["Front", "Back"]);
    expect(getProductViews("duffel")).toEqual(["Front", "Back"]);
  });

  it("renders a generated studio visual for every product on first mount", () => {
    const { container } = render(
      createElement(
        "div",
        null,
        ...products.map((product) =>
          createElement(ProductThumbnail, { key: product.id, productId: product.id }),
        ),
      ),
    );

    expect(container.querySelectorAll("canvas")).toHaveLength(products.length);
    expect(
      screen.getByRole("img", { name: "Weightlifting Belt studio product visual" }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/studio photo pending|studio photo needed/i)).not.toBeInTheDocument();
  });
});

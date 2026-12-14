import type { GarmentView } from "@/lib/garment-views";

export const GARMENT_ZONES = ["body", "sleeves", "collar", "trim", "panels"] as const;
export type GarmentZone = (typeof GARMENT_ZONES)[number];
export type ProductCategory =
  "Clothing & Streetwear" | "Sportswear & Team Kits" | "Leather Products";
export type ProductMasks = Partial<Record<GarmentZone, string>>;

export type ProductTemplate = {
  id: string;
  name: string;
  category: ProductCategory;
  views: Record<GarmentView, string | null>;
  masks: Record<GarmentView, ProductMasks>;
  moq: number;
  basePrice: number;
};

export function createProductTemplate(
  product: Pick<ProductTemplate, "id" | "name" | "category" | "moq" | "basePrice">,
  views: Partial<Record<GarmentView, string>> = {},
  masks: Partial<Record<GarmentView, ProductMasks>> = {},
): ProductTemplate {
  return {
    ...product,
    views: {
      Front: views.Front ?? null,
      "Right Side": views["Right Side"] ?? null,
      Back: views.Back ?? null,
      "Left Side": views["Left Side"] ?? null,
      "Left Sleeve": views["Left Sleeve"] ?? null,
      "Right Sleeve": views["Right Sleeve"] ?? null,
    },
    masks: {
      Front: masks.Front ?? {},
      "Right Side": masks["Right Side"] ?? {},
      Back: masks.Back ?? {},
      "Left Side": masks["Left Side"] ?? {},
      "Left Sleeve": masks["Left Sleeve"] ?? {},
      "Right Sleeve": masks["Right Sleeve"] ?? {},
    },
  };
}

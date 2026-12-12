import type { GarmentView } from "@/lib/garment-views";

const sleevedProducts = new Set([
  "hoodie",
  "zip-hoodie",
  "sweatshirt",
  "track",
  "varsity-jacket",
  "biker-jacket",
  "racing-suit",
  "football",
  "soccer-kit",
  "compression",
  "hockey-jersey",
  "polo",
  "tee",
]);

const garmentProductIds = new Set([
  "hoodie",
  "zip-hoodie",
  "tee",
  "polo",
  "sweatshirt",
  "cargo-jogger",
  "basketball-set",
  "soccer-kit",
  "track",
  "compression",
  "hockey-jersey",
  "biker-jacket",
  "varsity-jacket",
  "racing-suit",
  "boxing-gloves",
  "duffel",
  "football",
]);

export function isGarmentProductId(productId: string): boolean {
  return garmentProductIds.has(productId);
}

export function getProductViews(productId: string): GarmentView[] {
  if (sleevedProducts.has(productId)) {
    return ["Front", "Right Side", "Back", "Left Side", "Left Sleeve", "Right Sleeve"];
  }
  return ["Front", "Right Side", "Back", "Left Side"];
}

export function getProductViewLabel(productId: string, view: GarmentView) {
  if (productId === "boxing-gloves") {
    if (view === "Front") return "Palm";
    if (view === "Right Side") return "Side";
    if (view === "Left Side") return "Detail / Cuff";
  }
  if (productId === "duffel") {
    if (view === "Right Side") return "Side End";
    if (view === "Left Side") return "Opposite End";
  }
  return view;
}

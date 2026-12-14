import { lazy, Suspense, useEffect, useState } from "react";
import { ArrowRight, Download, FileUp, Link2, Printer, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { GarmentStudio3D } from "@/components/garment-studio-3d";
import { getProductViews } from "@/lib/product-views";
import { products } from "@/lib/kitflow-data";
import { GARMENT_VIEWS, type GarmentSurface, type GarmentView } from "@/lib/garment-views";
import {
  GARMENT_ZONES,
  type GarmentZone,
  type ProductMasks,
  createProductTemplate,
} from "@/lib/product-templates";
import type { TechPackDetails } from "@/lib/tech-pack-pdf";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const Garment3DPreview = lazy(() =>
  import("@/components/garment-3d-preview").then((module) => ({
    default: module.Garment3DPreview,
  })),
);

type MaterialOption = {
  label: string;
  gsm: string;
  fobUsd: number;
  laborPkr: number;
  stitch: string;
};

type Garment = {
  id: string;
  name: string;
  shortName: string;
  category: ProductCategory;
  materials: [MaterialOption, ...MaterialOption[]];
};
type ProductCategory = "Clothing & Streetwear" | "Sportswear & Team Kits" | "Leather Products";
function createCatalogProduct(
  id: string,
  name: string,
  shortName: string,
  category: ProductCategory,
  label: string,
  gsm: string,
  fobUsd: number,
  laborPkr: number,
  stitch: string,
): Garment {
  const material: MaterialOption = { label, gsm, fobUsd, laborPkr, stitch };
  return { id, name, shortName, category, materials: [material] };
}

type ColorSpec = { hex: string; pantone: string };
type LogoPlacementName =
  | "Left Chest"
  | "Center Chest"
  | "Sleeve"
  | "Back"
  | "Left Sleeve"
  | "Right Sleeve";
type LogoViewSpec = {
  placement: LogoPlacementName;
  x: number;
  y: number;
  size: number;
  rotation: number;
};

export type MakerSheetSpec = {
  sku: string;
  garmentId: string;
  product: string;
  category?: ProductCategory;
  moq?: number;
  basePrice?: number;
  brand: string;
  primary: ColorSpec;
  trim: ColorSpec;
  accent: ColorSpec;
  material: string;
  gsm: string;
  stitching: string;
  logoPlacement: LogoPlacementName;
  logoDataUrl: string | null;
  logoSize: number;
  logoPositionX: number;
  logoPositionY: number;
  logoRotation: number;
  logoSurface: GarmentSurface;
  logoPlacements: Record<GarmentView, LogoViewSpec>;
  photoByView?: Partial<Record<GarmentView, string>>;
  masksByView?: Partial<Record<GarmentView, ProductMasks>>;
  customizeSleeves: boolean;
  sleeveLength: SleeveLength;
  sleeveStyle: SleeveStyle;
  cuffStyle: CuffStyle;
  sleeveColor: ColorSpec;
  cuffColor: ColorSpec;
  addPanels: boolean;
  panelStyle: PanelStyle;
  panelColor: ColorSpec;
  addStripes: boolean;
  stripeStyle: StripeStyle;
  stripeColor: ColorSpec;
  stripeWidth: number;
  addLogo: boolean;
  addBackPrint: boolean;
  backName: string;
  backNumber: string;
  view: GarmentView;
  viewSpecs: readonly GarmentView[];
  sizeBreakdown: Record<string, number>;
  fobUsd: number;
  laborPkr: number;
  techPack?: TechPackDetails | null;
};

type SleeveLength = "Half Sleeve" | "Full Sleeve" | "Sleeveless";
type SleeveStyle = "Set-In Sleeve (Standard)" | "Raglan Sleeve" | "Drop-Shoulder / Oversized";
type CuffStyle = "Ribbed Knit Cuff" | "Clean Hemmed Cuff";
type PanelStyle = "Side Mesh Panels" | "Shoulder Yoke" | "Chest Color-Block";
type StripeStyle =
  "Shoulder Piping" | "Center Racing Stripe" | "Chest Band" | "Double Cuff Stripes";
type Zone =
  | "Body"
  | "Sleeves"
  | "Left Sleeve"
  | "Right Sleeve"
  | "Panels"
  | "Stripes"
  | "Collar"
  | "Logo"
  | "Back Print";

const garments: [Garment, ...Garment[]] = [
  {
    id: "football",
    name: "Football Jersey",
    shortName: "Football jersey",
    category: "Sportswear & Team Kits",
    materials: [
      {
        label: "140 GSM Polyester Interlock",
        gsm: "140 GSM",
        fobUsd: 9.4,
        laborPkr: 420,
        stitch: "4-needle overlock · 12 SPI",
      },
      {
        label: "160 GSM Birdseye Mesh",
        gsm: "160 GSM",
        fobUsd: 10.1,
        laborPkr: 450,
        stitch: "4-needle overlock · 12 SPI",
      },
      {
        label: "180 GSM Recycled Polyester",
        gsm: "180 GSM",
        fobUsd: 11.2,
        laborPkr: 480,
        stitch: "4-needle overlock · 12 SPI",
      },
    ],
  },
  {
    id: "hoodie",
    name: "Pullover Hoodie",
    shortName: "Pullover hoodie",
    category: "Clothing & Streetwear",
    materials: [
      {
        label: "280 GSM Cotton Fleece",
        gsm: "280 GSM",
        fobUsd: 11.5,
        laborPkr: 680,
        stitch: "5-thread overlock · coverstitch hems",
      },
      {
        label: "350 GSM Cotton Fleece",
        gsm: "350 GSM",
        fobUsd: 13.3,
        laborPkr: 740,
        stitch: "5-thread overlock · coverstitch hems",
      },
      {
        label: "400 GSM French Terry",
        gsm: "400 GSM",
        fobUsd: 14.1,
        laborPkr: 780,
        stitch: "5-thread overlock · coverstitch hems",
      },
    ],
  },
  {
    id: "compression",
    name: "Compression Top",
    shortName: "Compression top",
    category: "Sportswear & Team Kits",
    materials: [
      {
        label: "240 GSM Nylon-Spandex",
        gsm: "240 GSM",
        fobUsd: 7.2,
        laborPkr: 520,
        stitch: "Flatlock seams · 14 SPI",
      },
      {
        label: "280 GSM Squat-proof Nylon-Spandex",
        gsm: "280 GSM",
        fobUsd: 8.1,
        laborPkr: 560,
        stitch: "Flatlock seams · 14 SPI",
      },
      {
        label: "220 GSM Recycled Poly-Spandex",
        gsm: "220 GSM",
        fobUsd: 7.8,
        laborPkr: 540,
        stitch: "Flatlock seams · 14 SPI",
      },
    ],
  },
  {
    id: "track",
    name: "Track Jacket",
    shortName: "Track jacket",
    category: "Sportswear & Team Kits",
    materials: [
      {
        label: "220 GSM Polyester Tricot",
        gsm: "220 GSM",
        fobUsd: 12.4,
        laborPkr: 720,
        stitch: "4-needle overlock · coverstitched seams",
      },
      {
        label: "260 GSM Interlock Knit",
        gsm: "260 GSM",
        fobUsd: 13.8,
        laborPkr: 780,
        stitch: "4-needle overlock · coverstitched seams",
      },
      {
        label: "280 GSM Recycled Poly",
        gsm: "280 GSM",
        fobUsd: 14.6,
        laborPkr: 820,
        stitch: "4-needle overlock · coverstitched seams",
      },
    ],
  },
  ...(
    [
      [
        "zip-hoodie",
        "Zip-Up Hoodie",
        "Zip-up hoodie",
        "Clothing & Streetwear",
        "350 GSM Cotton Fleece",
        "350 GSM",
        13.8,
        740,
        "5-thread overlock · coverstitch hems",
      ],
      [
        "tee",
        "Crewneck T-Shirt",
        "Crewneck T-shirt",
        "Clothing & Streetwear",
        "220 GSM Combed Cotton Jersey",
        "220 GSM",
        4.9,
        280,
        "4-needle overlock · coverstitched hems",
      ],
      [
        "polo",
        "Polo Shirt",
        "Polo shirt",
        "Clothing & Streetwear",
        "220 GSM Cotton Pique",
        "220 GSM",
        6.8,
        360,
        "3-button placket · reinforced collar",
      ],
      [
        "sweatshirt",
        "Sweatshirt",
        "Fleece sweatshirt",
        "Clothing & Streetwear",
        "320 GSM Cotton Fleece",
        "320 GSM",
        10.4,
        620,
        "5-thread overlock · ribbed trims",
      ],
      [
        "cargo-jogger",
        "Cargo / Jogger Pants",
        "Cargo jogger pants",
        "Clothing & Streetwear",
        "280 GSM Cotton Twill",
        "280 GSM",
        12.2,
        650,
        "Reinforced pocket seams · elastic cuffs",
      ],
      [
        "basketball-set",
        "Basketball Set (Jersey + Shorts)",
        "Basketball set",
        "Sportswear & Team Kits",
        "160 GSM Birdseye Mesh",
        "160 GSM",
        12.8,
        520,
        "Sublimated mesh · reinforced seams",
      ],
      [
        "soccer-kit",
        "Football / Soccer Kit (Jersey + Shorts)",
        "Football / soccer kit",
        "Sportswear & Team Kits",
        "140 GSM Polyester Interlock",
        "140 GSM",
        9.4,
        420,
        "4-needle overlock · 12 SPI",
      ],
      [
        "hockey-jersey",
        "American Football / Ice Hockey Jersey",
        "Football / hockey jersey",
        "Sportswear & Team Kits",
        "220 GSM Polyester Mesh",
        "220 GSM",
        24.5,
        980,
        "Reinforced shoulder seams · mesh body",
      ],
      [
        "biker-jacket",
        "Leather Biker / Moto Jacket",
        "Leather biker jacket",
        "Leather Products",
        "1.2mm Full-Grain Cowhide",
        "1.2 mm",
        68,
        1850,
        "Bound lining · reinforced leather seams",
      ],
      [
        "varsity-jacket",
        "Leather Varsity / Bomber Jacket",
        "Leather varsity jacket",
        "Leather Products",
        "1.0mm Cowhide · rib knit trims",
        "1.0 mm",
        72,
        1950,
        "Snap front · leather sleeve setting",
      ],
      [
        "racing-suit",
        "Leather Racing Suit (Motorbike)",
        "Leather racing suit",
        "Leather Products",
        "1.2mm Race-Grade Cowhide",
        "1.2 mm",
        245,
        4800,
        "Safety seams · reinforced armor pockets",
      ],
      [
        "boxing-gloves",
        "Leather Boxing Gloves",
        "Leather boxing gloves",
        "Leather Products",
        "Premium Cowhide · Multi-Layer Foam",
        "12 oz",
        14.8,
        580,
        "Hand-stitched palm · hook-and-loop cuff",
      ],
      [
        "duffel",
        "Leather Gym / Duffel Bag",
        "Leather gym duffel bag",
        "Leather Products",
        "Full-Grain Cowhide · Cotton Lining",
        "1.2 mm",
        48,
        1250,
        "Reinforced handles · bound seams",
      ],
      [
        "oversized-hoodie",
        "Oversized Drop-Shoulder Hoodie",
        "Oversized hoodie",
        "Clothing & Streetwear",
        "380 GSM Cotton Fleece",
        "380 GSM",
        16.5,
        820,
        "Dropped shoulder · double-needle hems",
      ],
      [
        "oversized-tee",
        "Oversized Heavyweight Tee",
        "Heavyweight oversized tee",
        "Clothing & Streetwear",
        "280 GSM Combed Cotton",
        "280 GSM",
        7.4,
        360,
        "Reinforced rib neck · coverstitch hems",
      ],
      [
        "raglan-tee",
        "Raglan T-Shirt",
        "Raglan tee",
        "Clothing & Streetwear",
        "220 GSM Cotton Jersey",
        "220 GSM",
        6.2,
        320,
        "Raglan sleeve seams · coverstitch hems",
      ],
      [
        "track-pants",
        "Track Pants",
        "Track pants",
        "Clothing & Streetwear",
        "220 GSM Polyester Tricot",
        "220 GSM",
        10.8,
        560,
        "Elastic waist · reinforced side seams",
      ],
      [
        "shorts",
        "Athletic Shorts",
        "Athletic shorts",
        "Clothing & Streetwear",
        "140 GSM Polyester Mesh",
        "140 GSM",
        6.8,
        320,
        "Elastic waist · mesh lining",
      ],
      [
        "cricket-kit",
        "Cricket Kit",
        "Cricket kit",
        "Sportswear & Team Kits",
        "160 GSM Performance Polyester",
        "160 GSM",
        18.5,
        760,
        "Moisture-wicking mesh · reinforced seams",
      ],
      [
        "baseball-jersey",
        "Baseball Jersey",
        "Baseball jersey",
        "Sportswear & Team Kits",
        "180 GSM Polyester Mesh",
        "180 GSM",
        15.2,
        690,
        "Button-front placket · contrast piping",
      ],
      [
        "ice-hockey-jersey",
        "Ice Hockey Jersey",
        "Ice hockey jersey",
        "Sportswear & Team Kits",
        "240 GSM Heavy Polyester Mesh",
        "240 GSM",
        27,
        1080,
        "Reinforced yoke · heavy mesh seams",
      ],
      [
        "american-football-jersey",
        "American Football Jersey",
        "American football jersey",
        "Sportswear & Team Kits",
        "240 GSM Performance Mesh",
        "240 GSM",
        29,
        1150,
        "Reinforced shoulder seams · padded-fit cut",
      ],
      [
        "windbreaker",
        "Windbreaker Jacket",
        "Windbreaker",
        "Sportswear & Team Kits",
        "Ripstop Polyester Shell",
        "Lightweight",
        19.5,
        760,
        "Water-resistant shell · bound seams",
      ],
      [
        "mma-fight-shorts",
        "MMA Fight Shorts",
        "MMA shorts",
        "Sportswear & Team Kits",
        "Microfiber Polyester",
        "Lightweight",
        12.5,
        520,
        "Reinforced seams · hook-and-loop closure",
      ],
      [
        "mma-gloves",
        "MMA Sparring Gloves",
        "MMA gloves",
        "Leather Products",
        "Premium Cowhide · Multi-Layer Foam",
        "Open-finger",
        18,
        680,
        "Padded knuckles · reinforced palm stitching",
      ],
      [
        "weightlifting-belt",
        "Weightlifting Belt",
        "Leather lifting belt",
        "Leather Products",
        "4 mm Full-Grain Leather",
        "4 mm",
        22,
        760,
        "Reinforced buckle · stitched edges",
      ],
      [
        "moto-racing-jacket",
        "Leather Moto Racing Jacket",
        "Moto racing jacket",
        "Leather Products",
        "1.3mm Race-Grade Cowhide",
        "1.3 mm",
        92,
        2300,
        "Pre-curved panels · reinforced safety seams",
      ],
    ] as const
  ).map(([id, name, shortName, category, label, gsm, fobUsd, laborPkr, stitch]) =>
    createCatalogProduct(id, name, shortName, category, label, gsm, fobUsd, laborPkr, stitch),
  ),
];
const productCategories: ProductCategory[] = [
  "Clothing & Streetwear",
  "Sportswear & Team Kits",
  "Leather Products",
];

const colorChoices = [
  { name: "Black", hex: "#171717", pantone: "Black C" },
  { name: "Royal", hex: "#165DCE", pantone: "2728 C" },
  { name: "Red", hex: "#D62828", pantone: "186 C" },
  { name: "White", hex: "#F5F5F4", pantone: "663 C" },
  { name: "Forest", hex: "#176B4D", pantone: "3425 C" },
  { name: "Orange", hex: "#FF6A00", pantone: "151 C" },
  { name: "Gold", hex: "#F4B400", pantone: "1235 C" },
  { name: "Navy", hex: "#14213D", pantone: "289 C" },
];
const logoPlacements = [
  "Left Chest",
  "Center Chest",
  "Sleeve",
  "Back",
  "Left Sleeve",
  "Right Sleeve",
] as const;
const sleeveLengths: SleeveLength[] = ["Half Sleeve", "Full Sleeve", "Sleeveless"];
const sleeveStyles: SleeveStyle[] = [
  "Set-In Sleeve (Standard)",
  "Raglan Sleeve",
  "Drop-Shoulder / Oversized",
];
const cuffStyles: CuffStyle[] = ["Ribbed Knit Cuff", "Clean Hemmed Cuff"];
const panelStyles: PanelStyle[] = ["Side Mesh Panels", "Shoulder Yoke", "Chest Color-Block"];
const stripeStyles: StripeStyle[] = [
  "Shoulder Piping",
  "Center Racing Stripe",
  "Chest Band",
  "Double Cuff Stripes",
];
const sizeBreakdown = { S: 2, M: 4, L: 5, XL: 5, XXL: 2 };
const minOrderQuantity = 50;
const estimatedLeadTime = "7–10 days after artwork approval";
const defaultSleeveLength = (garmentId: string): SleeveLength => {
  if (!getProductViews(garmentId).includes("Left Sleeve")) return "Sleeveless";
  return ["hoodie", "zip-hoodie", "sweatshirt", "track", "varsity-jacket", "biker-jacket", "racing-suit", "windbreaker", "moto-racing-jacket"].includes(garmentId)
    ? "Full Sleeve"
    : "Half Sleeve";
};
const urduFactoryReplacements: [RegExp, string][] = [
  [/4[- ]needle/gi, "چار سوئی کی سلائی"],
  [/overlock/gi, "اوورلاک سلائی"],
  [/coverstitch/gi, "کور اسٹیچ سلائی"],
  [/flatlock/gi, "فلیٹ لاک سلائی"],
  [/half sleeve/gi, "آدھی آستین"],
  [/full sleeve/gi, "پوری آستین"],
  [/sleeveless/gi, "بغیر آستین"],
  [/set-in sleeve \(standard\)/gi, "معیاری سیٹ اِن آستین"],
  [/raglan sleeve/gi, "رگلان آستین"],
  [/drop-shoulder \/ oversized/gi, "ڈراپ شولڈر، کشادہ انداز"],
  [/ribbed knit cuff/gi, "رب والی بُنی ہوئی کف"],
  [/clean hemmed cuff/gi, "سادہ موڑا ہوا کنارہ"],
  [/stitch(?:ing)?/gi, "سلائی"],
  [/seam/gi, "جوڑ"],
  [/hem/gi, "کنارہ موڑ کر سلائی"],
  [/left chest/gi, "بائیں سینے پر"],
  [/right chest/gi, "دائیں سینے پر"],
  [/left side/gi, "بائیں جانب"],
  [/right side/gi, "دائیں جانب"],
  [/left sleeve/gi, "بائیں آستین"],
  [/right sleeve/gi, "دائیں آستین"],
  [/cutting/gi, "کپڑا کاٹنے"],
  [/sleeve/gi, "آستین"],
  [/embroidery/gi, "کڑھائی"],
  [/print/gi, "پرنٹنگ"],
  [/GSM/gi, "گرام فی مربع میٹر"],
];

function translateFactoryTerms(value: string) {
  return urduFactoryReplacements.reduce(
    (translated, [pattern, replacement]) => translated.replace(pattern, replacement),
    value,
  );
}

function garmentTypeUrdu(value: string | null) {
  if (!value) return "شناخت نہیں ہوئی";
  if (/hoodie|sweatshirt/i.test(value)) return "ہُڈی";
  if (/jersey|t[\s-]?shirt|tee/i.test(value)) return "کھیلوں کی قمیص";
  if (/track jacket/i.test(value)) return "ٹرَیک جیکٹ";
  if (/compression top/i.test(value)) return "کمپریشن قمیص";
  return "لباس";
}

function getColorSpec(hex: string): ColorSpec {
  const normalize = (value: string): [number, number, number] => {
    const number = Number.parseInt(value, 16);
    return [number >> 16, (number >> 8) & 255, number & 255];
  };
  const rgb = normalize(hex.slice(1));
  const closest = colorChoices
    .map((option) => {
      const candidate = normalize(option.hex.slice(1));
      const distance =
        (rgb[0] - candidate[0]) ** 2 + (rgb[1] - candidate[1]) ** 2 + (rgb[2] - candidate[2]) ** 2;
      return { distance, option };
    })
    .reduce((best, candidate) => (candidate.distance < best.distance ? candidate : best));
  return { hex, pantone: closest.option.pantone };
}

function newSku() {
  const suffix = Math.floor(Math.random() * 9000) + 1000;
  return `KF-${new Date().toISOString().slice(2, 10).replaceAll("-", "")}-${suffix}`;
}

async function compressProductPhoto(file: File) {
  const source = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read the selected product photo."));
    };
    reader.onerror = () =>
      reject(reader.error ?? new Error("Could not read the selected product photo."));
    reader.readAsDataURL(file);
  });
  const image = new Image();
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error("The selected product photo is not a valid image."));
    image.src = source;
  });
  const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not prepare the product photo preview.");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.88);
}

export function createDemoMakerSheet(): MakerSheetSpec {
  const primary = { hex: "#165DCE", pantone: "2728 C" };
  const trim = { hex: "#F5F5F4", pantone: "663 C" };
  const accent = { hex: "#FF6A00", pantone: "151 C" };
  const logoPlacements: MakerSheetSpec["logoPlacements"] = {
    Front: { placement: "Left Chest", x: -0.2, y: 0.36, size: 38, rotation: 0 },
    Back: { placement: "Back", x: 0, y: 0.3, size: 38, rotation: 0 },
    "Left Sleeve": { placement: "Left Sleeve", x: 0, y: 0.25, size: 38, rotation: 0 },
    "Right Sleeve": { placement: "Right Sleeve", x: 0, y: 0.25, size: 38, rotation: 0 },
  };
  return {
    sku: "DEMO-KF-001",
    garmentId: "hoodie",
    product: "Pullover Hoodie",
    category: "Clothing & Streetwear",
    moq: 100,
    basePrice: 11.5,
    brand: "Sialkot sample",
    primary,
    trim,
    accent,
    material: "280 GSM Cotton Fleece",
    gsm: "280 GSM",
    stitching: "5-thread overlock · coverstitch hems",
    logoPlacement: "Left Chest",
    logoDataUrl: null,
    logoSize: 38,
    logoPositionX: -0.2,
    logoPositionY: 0.36,
    logoRotation: 0,
    logoSurface: "Front",
    logoPlacements,
    photoByView: {},
    masksByView: {},
    customizeSleeves: false,
    sleeveLength: "Full Sleeve",
    sleeveStyle: "Set-In Sleeve (Standard)",
    cuffStyle: "Ribbed Knit Cuff",
    sleeveColor: primary,
    cuffColor: trim,
    addPanels: false,
    panelStyle: "Side Mesh Panels",
    panelColor: primary,
    addStripes: false,
    stripeStyle: "Shoulder Piping",
    stripeColor: accent,
    stripeWidth: 3,
    addLogo: false,
    addBackPrint: false,
    backName: "",
    backNumber: "",
    view: "Front",
    viewSpecs: getProductViews("hoodie"),
    sizeBreakdown: { ...sizeBreakdown },
    fobUsd: 11.5,
    laborPkr: 680,
    techPack: null,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isShareableMakerSheet(value: unknown): value is MakerSheetSpec {
  if (!isRecord(value)) return false;
  const placements = value["logoPlacements"];
  if (!isRecord(placements)) return false;
  const isImageData = (image: unknown) =>
    typeof image === "string" && /^data:image\/(?:png|jpeg|webp);base64,/i.test(image);
  const isPhotoMap = (photos: unknown) =>
    photos === undefined ||
    (isRecord(photos) &&
      Object.entries(photos).every(
        ([view, image]) =>
          GARMENT_VIEWS.some((knownView) => knownView === view) && isImageData(image),
      ));
  const isMaskMap = (masks: unknown) =>
    masks === undefined ||
    (isRecord(masks) &&
      Object.entries(masks).every(
        ([view, zoneMasks]) =>
          GARMENT_VIEWS.some((knownView) => knownView === view) &&
          isRecord(zoneMasks) &&
          Object.entries(zoneMasks).every(
            ([zone, image]) =>
              GARMENT_ZONES.some((knownZone) => knownZone === zone) &&
              typeof image === "string" &&
              /^data:image\/png;base64,/i.test(image),
          ),
      ));
  const isColor = (candidate: unknown) =>
    isRecord(candidate) &&
    typeof candidate["hex"] === "string" &&
    /^#[0-9a-f]{6}$/i.test(candidate["hex"]) &&
    typeof candidate["pantone"] === "string";
  const isLogoSpec = (candidate: unknown) =>
    isRecord(candidate) &&
    logoPlacements.some((placement) => placement === candidate["placement"]) &&
    typeof candidate["x"] === "number" &&
    Number.isFinite(candidate["x"]) &&
    Math.abs(candidate["x"]) <= 1.1 &&
    typeof candidate["y"] === "number" &&
    Number.isFinite(candidate["y"]) &&
    typeof candidate["size"] === "number" &&
    candidate["size"] >= 16 &&
    candidate["size"] <= 120 &&
    typeof candidate["rotation"] === "number" &&
    Number.isFinite(candidate["rotation"]) &&
    candidate["rotation"] >= -180 &&
    candidate["rotation"] <= 180;
  const isStringArray = (candidate: unknown) =>
    Array.isArray(candidate) && candidate.every((item) => typeof item === "string");
  const isTechPack = (candidate: unknown) =>
    candidate === null ||
    (isRecord(candidate) &&
      typeof candidate["sourceFile"] === "string" &&
      (typeof candidate["garmentType"] === "string" || candidate["garmentType"] === null) &&
      (typeof candidate["fabric"] === "string" || candidate["fabric"] === null) &&
      (typeof candidate["gsm"] === "string" || candidate["gsm"] === null) &&
      isStringArray(candidate["colors"]) &&
      isStringArray(candidate["measurements"]) &&
      isRecord(candidate["sizeBreakdown"]) &&
      Object.values(candidate["sizeBreakdown"]).every(
        (quantity) => typeof quantity === "number" && Number.isSafeInteger(quantity),
      ) &&
      isStringArray(candidate["placements"]) &&
      isStringArray(candidate["instructions"]) &&
      typeof candidate["rawText"] === "string");
  return (
    typeof value["sku"] === "string" &&
    typeof value["garmentId"] === "string" &&
    typeof value["product"] === "string" &&
    (value["category"] === undefined ||
      ["Clothing & Streetwear", "Sportswear & Team Kits", "Leather Products"].includes(
        String(value["category"]),
      )) &&
    (value["moq"] === undefined ||
      (typeof value["moq"] === "number" &&
        Number.isSafeInteger(value["moq"]) &&
        value["moq"] > 0)) &&
    (value["basePrice"] === undefined ||
      (typeof value["basePrice"] === "number" && Number.isFinite(value["basePrice"]))) &&
    typeof value["brand"] === "string" &&
    isPhotoMap(value["photoByView"]) &&
    isMaskMap(value["masksByView"]) &&
    GARMENT_VIEWS.every((view) => isLogoSpec(placements[view])) &&
    isColor(value["primary"]) &&
    isColor(value["trim"]) &&
    isColor(value["accent"]) &&
    isColor(value["sleeveColor"]) &&
    isColor(value["cuffColor"]) &&
    isColor(value["panelColor"]) &&
    isColor(value["stripeColor"]) &&
    typeof value["material"] === "string" &&
    typeof value["gsm"] === "string" &&
    typeof value["stitching"] === "string" &&
    sleeveLengths.includes(value["sleeveLength"] as SleeveLength) &&
    sleeveStyles.includes(value["sleeveStyle"] as SleeveStyle) &&
    cuffStyles.includes(value["cuffStyle"] as CuffStyle) &&
    typeof value["addLogo"] === "boolean" &&
    typeof value["addBackPrint"] === "boolean" &&
    typeof value["backName"] === "string" &&
    typeof value["backNumber"] === "string" &&
    GARMENT_VIEWS.some((view) => view === value["view"]) &&
    GARMENT_VIEWS.some((view) => view === value["logoSurface"]) &&
    Array.isArray(value["viewSpecs"]) &&
    value["viewSpecs"].every(
      (view) => typeof view === "string" && GARMENT_VIEWS.some((knownView) => knownView === view),
    ) &&
    isRecord(value["sizeBreakdown"]) &&
    Object.values(value["sizeBreakdown"]).every(
      (quantity) => typeof quantity === "number" && Number.isSafeInteger(quantity),
    ) &&
    typeof value["fobUsd"] === "number" &&
    Number.isFinite(value["fobUsd"]) &&
    typeof value["laborPkr"] === "number" &&
    Number.isFinite(value["laborPkr"]) &&
    typeof value["logoSize"] === "number" &&
    typeof value["logoPositionX"] === "number" &&
    typeof value["logoPositionY"] === "number" &&
    typeof value["logoRotation"] === "number" &&
    isTechPack(value["techPack"]) &&
    (value["logoDataUrl"] === null ||
      (typeof value["logoDataUrl"] === "string" &&
        /^data:image\/(?:png|jpeg|svg\+xml);base64,/i.test(value["logoDataUrl"])))
  );
}

function ColorControl({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const colorSpec = getColorSpec(value);
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {colorChoices.map((color) => (
          <button
            type="button"
            key={color.name}
            aria-label={`${label}: ${color.name}`}
            aria-pressed={value.toLowerCase() === color.hex.toLowerCase()}
            title={`${color.name} · approx. ${color.pantone}`}
            onClick={() => onChange(color.hex)}
            className={`size-8 rounded-full border border-slate-300 shadow-sm ring-offset-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00] ${value.toLowerCase() === color.hex.toLowerCase() ? "ring-2 ring-[#FF6A00]" : ""}`}
            style={{ backgroundColor: color.hex }}
          />
        ))}
        <label
          className="relative grid size-8 cursor-pointer place-items-center overflow-hidden rounded-full border border-slate-300 bg-white text-[9px] font-bold text-slate-600 shadow-sm"
          title="Choose custom color"
        >
          +
          <input
            aria-label={`${label} custom color`}
            type="color"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Approx. Pantone {colorSpec.pantone}</p>
    </fieldset>
  );
}

function formatSheetText(sheet: MakerSheetSpec) {
  const lines = [
    `SIALKOT MAKER SHEET · ${sheet.sku}`,
    `Product: ${sheet.product} · ${sheet.category ?? "Category pending"} · MOQ ${sheet.moq ?? minOrderQuantity} · base FOB $${(sheet.basePrice ?? sheet.fobUsd).toFixed(2)}`,
    `2D views: ${sheet.viewSpecs.join(" and ")}`,
    `Product photos supplied: ${Object.keys(sheet.photoByView ?? {}).join(", ") || "none · upload studio views before production"}`,
    `Zone masks supplied: ${
      Object.entries(sheet.masksByView ?? {})
        .map(([view, masks]) => `${view} (${Object.keys(masks).join(", ")})`)
        .join(" · ") || "none · color mapping is a visual reference only"
    }`,
    `Brand: ${sheet.brand || "Unbranded sample"} · logo: ${sheet.addLogo ? `${sheet.logoPlacement} at X ${sheet.logoPositionX.toFixed(2)} / Y ${sheet.logoPositionY.toFixed(2)} on ${sheet.logoSurface}${sheet.logoDataUrl ? ` · uploaded artwork · ${sheet.logoSize}px` : " · brand text"}` : "not requested"}`,
    ...sheet.viewSpecs.map((view) => {
      const logo = sheet.logoPlacements[view];
      return `${view} logo placement: ${sheet.addLogo ? `${logo.placement} · X ${logo.x.toFixed(2)} / Y ${logo.y.toFixed(2)} · ${logo.size}px · ${logo.rotation}°` : "not requested"}`;
    }),
    `Back name and number: ${sheet.addBackPrint ? `${sheet.backName || "—"} / ${sheet.backNumber || "—"}` : "not requested"}`,
    `Material: ${sheet.material} · Fabric GSM: ${sheet.gsm}`,
    `Garment measurements: ${sheet.techPack?.measurements.join(" | ") || "Not supplied; confirm graded measurements with factory."}`,
    `Sleeves: ${sheet.sleeveLength} · ${sheet.sleeveStyle} · ${sheet.cuffStyle} · sleeve ${sheet.customizeSleeves ? sheet.sleeveColor.hex : sheet.primary.hex} · cuff ${sheet.cuffColor.hex}`,
    `Cut-and-sew panels: ${sheet.addPanels ? `${sheet.panelStyle} · ${sheet.panelColor.hex}` : "off"}`,
    `Stripes / piping: ${sheet.addStripes ? `${sheet.stripeStyle} · ${sheet.stripeColor.hex} · ${sheet.stripeWidth === 3 ? "Thin Piping" : "Bold Stripe"}` : "off"}`,
    `2D garment specifications supplied for ${sheet.viewSpecs.join(" and ")}; current view: ${sheet.view}`,
    `Stitching: ${sheet.stitching}`,
    `Colors: Body ${sheet.primary.hex} / approx. Pantone ${sheet.primary.pantone}; Collar/cuff ${sheet.trim.hex} / approx. Pantone ${sheet.trim.pantone}`,
    `Sizes (S / M / L / XL / XXL): ${Object.values(sheet.sizeBreakdown).join(" / ")}`,
    `Estimated FOB: $${sheet.fobUsd.toFixed(2)} per pc · Karigar labor: PKR ${sheet.laborPkr.toLocaleString()} per pc`,
    `Minimum order: ${sheet.moq ?? minOrderQuantity} pcs · Estimated lead: ${estimatedLeadTime}`,
    "Estimate only; final pricing and production specs require factory confirmation.",
  ];
  if (sheet.techPack) {
    const techPack = sheet.techPack;
    lines.push(
      "",
      "TECH PACK PDF EXTRACTION · ٹیک پیک کی تفصیلات",
      `Source file / ماخذ فائل: ${techPack.sourceFile}`,
      `Garment type / لباس کی قسم: ${techPack.garmentType ?? "Not detected / شناخت نہیں ہوئی"}`,
      `Fabric / کپڑا: ${techPack.fabric ?? sheet.material}`,
      `Fabric weight / کپڑے کا وزن: ${techPack.gsm ?? sheet.gsm} · گرام فی مربع میٹر`,
      `Colors and Pantone / رنگ اور پینٹون: ${techPack.colors.join(" | ") || "Not detected / شناخت نہیں ہوئی"}`,
      `Size quantities / سائز کے مطابق مقدار: ${
        Object.entries(techPack.sizeBreakdown)
          .map(([size, quantity]) => `${size}: ${quantity}`)
          .join(" | ") || "Use sample run breakdown / نمونے کی مقدار استعمال کریں"
      }`,
      `Print and embroidery placement / پرنٹ اور کڑھائی کی جگہ: ${techPack.placements.join(" | ") || "Not specified / درج نہیں"}`,
      `Cutting and stitching instructions / کٹنگ اور سلائی کی ہدایات: ${techPack.instructions.join(" | ") || "See source text / اصل متن دیکھیں"}`,
      "EXTRACTED SOURCE TEXT · PDF سے حاصل شدہ اصل متن",
      techPack.rawText,
    );
  }
  return lines.join("\n");
}

export function MakerSheetViews({ sheet }: { sheet: MakerSheetSpec }) {
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {sheet.viewSpecs.map((view) => {
        const logo = sheet.logoPlacements[view];
        return (
          <div
            key={view}
            className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-950"
          >
            <p className="mb-1 text-center text-xs font-bold uppercase tracking-wide">{view}</p>
            <GarmentStudio3D
              key={view}
              garment={{ id: sheet.garmentId, name: sheet.product }}
              visualGarmentId={sheet.garmentId === "custom-style" ? "tee" : sheet.garmentId}
              primary={sheet.primary.hex}
              trim={sheet.trim.hex}
              sleeveColor={sheet.customizeSleeves ? sheet.sleeveColor.hex : sheet.primary.hex}
              cuffColor={sheet.cuffColor.hex}
              panelColor={sheet.panelColor.hex}
              stripeColor={sheet.stripeColor.hex}
              sleeveLength={sheet.sleeveLength}
              sleeveStyle={sheet.sleeveStyle}
              cuffStyle={sheet.cuffStyle}
              panelStyle={sheet.panelStyle}
              stripeStyle={sheet.stripeStyle}
              stripeWidth={sheet.stripeWidth}
              addPanels={sheet.addPanels}
              addStripes={sheet.addStripes}
              addLogo={sheet.addLogo}
              addBackPrint={sheet.addBackPrint}
              gsm={sheet.gsm}
              brand={sheet.brand}
              placement={logo.placement}
              logoDataUrl={sheet.logoDataUrl}
              logo={{ size: logo.size, x: logo.x, y: logo.y, rotation: logo.rotation }}
              backName={sheet.backName}
              backNumber={sheet.backNumber}
              view={view}
              activeZone="Body"
              readOnly
              onZoneSelect={() => undefined}
              onViewChange={() => undefined}
              onLogoPlace={() => undefined}
              onLogoRotate={() => undefined}
            />
            {sheet.addLogo && (
              <p className="mt-1 text-center text-[10px] text-muted-foreground">
                {logo.placement} · X {logo.x.toFixed(2)} / Y {logo.y.toFixed(2)} · {logo.size}px ·
                {logo.rotation}°
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ReadOnlyBuyerPreview({ sheet }: { sheet: MakerSheetSpec }) {
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border p-3">
          <p className="text-xs font-semibold uppercase text-muted-foreground">Est. unit price</p>
          <p className="mt-1 text-xl font-extrabold text-[#FF6B00]">
            ${sheet.fobUsd.toFixed(2)} USD / pc
          </p>
          <p className="text-xs text-muted-foreground">Indicative FOB estimate</p>
        </div>
        <div className="rounded-lg border p-3">
          <p className="text-xs font-semibold uppercase text-muted-foreground">Minimum order</p>
          <p className="mt-1 text-xl font-extrabold">{sheet.moq ?? minOrderQuantity} pcs</p>
        </div>
        <div className="rounded-lg border p-3">
          <p className="text-xs font-semibold uppercase text-muted-foreground">Production lead</p>
          <p className="mt-1 text-lg font-extrabold">7–10 days</p>
          <p className="text-xs text-muted-foreground">After artwork approval · Sialkot export</p>
        </div>
      </div>
      <MakerSheetViews sheet={sheet} />
      {sheet.techPack && (
        <section className="mt-4 rounded-lg border p-4">
          <h3 className="font-bold">Tech pack specifications</h3>
          <div className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
            <p>Fabric: {sheet.techPack.fabric ?? sheet.material}</p>
            <p>Weight: {sheet.techPack.gsm ?? sheet.gsm}</p>
            <p>Colors: {sheet.techPack.colors.join(" · ") || "As shown in mockup"}</p>
            <p>
              Size quantities:{" "}
              {Object.entries(sheet.sizeBreakdown)
                .map(([size, quantity]) => `${size} ${quantity}`)
                .join(" · ")}
            </p>
            <p className="sm:col-span-2">
              Print / embroidery: {sheet.techPack.placements.join(" · ") || "As shown in mockup"}
            </p>
            <p className="sm:col-span-2">
              Measurements: {sheet.techPack.measurements.join(" · ") || "Not supplied in tech pack"}
            </p>
            <p className="sm:col-span-2">
              Stitching / cutting: {sheet.techPack.instructions.join(" · ") || sheet.stitching}
            </p>
          </div>
        </section>
      )}
      <p className="mt-3 text-xs text-muted-foreground">
        Read-only preview · shared design details are encoded in this link. Confirm final pricing,
        measurements, and production timing with the factory.
      </p>
    </div>
  );
}

function UrduSpec({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
      <p className="text-xs font-semibold text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm font-medium">{value}</p>
    </div>
  );
}

export function MakerSheetCard({
  sheet,
  hideFloorAction = false,
  demo = false,
}: {
  sheet: MakerSheetSpec;
  hideFloorAction?: boolean;
  demo?: boolean;
}) {
  const download = () => {
    const blob = new Blob([formatSheetText(sheet)], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${sheet.sku}-maker-sheet.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const sendToMakerFloor = () => {
    const handoffKey = `kitflow-maker-sheet:${sheet.sku}`;
    try {
      window.sessionStorage.setItem(handoffKey, JSON.stringify(sheet));
      window.location.assign(`/maker?makerSheet=${encodeURIComponent(handoffKey)}`);
    } catch (error) {
      console.error("Could not hand off maker sheet", error);
      toast.error("Could not prepare the maker handoff. Try downloading the spec instead.");
    }
  };

  const copySummary = async () => {
    const summary = `Sample request ${sheet.sku}: ${sheet.product}, ${sheet.material}, ${sheet.gsm}. Body ${sheet.primary.pantone}; sleeves ${sheet.sleeveLength}, ${sheet.sleeveStyle}, ${sheet.cuffStyle}; panels ${sheet.addPanels ? sheet.panelStyle : "off"}; stripes ${sheet.addStripes ? sheet.stripeStyle : "off"}. Technical views: ${sheet.viewSpecs.join(", ")}. Back print ${sheet.addBackPrint ? `${sheet.backName || "-"} / ${sheet.backNumber || "-"}` : "off"}. Est. FOB $${sheet.fobUsd.toFixed(2)}/pc. Specs are indicative; please confirm final quote.`;
    try {
      await navigator.clipboard.writeText(summary);
      toast.success("Buyer summary copied for WhatsApp");
    } catch (error) {
      console.error("Could not copy buyer summary", error);
      toast.error("Clipboard access failed. Please copy the summary manually.");
    }
  };

  return (
    <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div
        id="maker-sheet-print"
        className="rounded-xl border border-slate-200 p-5 dark:border-slate-700"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-700">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF6A00]">
              Sialkot · SpecProof™ sample card
            </p>
            <h3 className="mt-1 text-xl font-extrabold">{sheet.product}</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {sheet.sku} · {sheet.category ?? "Product"} · MOQ {sheet.moq ?? minOrderQuantity} ·{" "}
              {sheet.brand || "Unbranded sample"} · logo:{" "}
              {sheet.addLogo
                ? `${sheet.logoPlacement} · X ${sheet.logoPositionX.toFixed(2)} / Y ${sheet.logoPositionY.toFixed(2)} · ${sheet.logoSurface}${sheet.logoDataUrl ? ` · uploaded artwork (${sheet.logoSize}px)` : ""}`
                : "not requested"}
            </p>
          </div>
          <Badge className={demo ? "bg-amber-100 text-amber-900 hover:bg-amber-100" : "bg-emerald-100 text-emerald-800 hover:bg-emerald-100"}>
            {demo ? "Demo · sample only" : "Factory estimate"}
          </Badge>
        </div>
        <h4 className="mt-4 text-sm font-bold">Customized garment views · mockup positions</h4>
        <MakerSheetViews sheet={sheet} />
        <section className="mt-4 rounded-xl border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-950 dark:bg-sky-950/20">
          <h4 className="font-bold">Factory notes · کارخانہ کاریگر شیٹ</h4>
          <p className="mt-2 text-sm">
            Sleeve length: {sheet.sleeveLength} · Construction: {sheet.sleeveStyle} · Cuff finish: {sheet.cuffStyle}
          </p>
          <p className="font-urdu text-sm leading-loose" dir="rtl" lang="ur-PK">
            آستین کی لمبائی: {translateFactoryTerms(sheet.sleeveLength)} · آستین کی سلائی: {translateFactoryTerms(sheet.sleeveStyle)} · کف کی تکمیل: {translateFactoryTerms(sheet.cuffStyle)}
          </p>
          <p className="mt-2 font-urdu text-sm leading-loose" dir="rtl" lang="ur-PK">
            کپڑا: {sheet.material} · وزن: {sheet.gsm}۔ کپڑا کاٹنے سے پہلے تمام پینلز، رخ اور سائز
            اصل ٹیک پیک کے مطابق نشان زد کریں۔
          </p>
          <p className="font-urdu text-sm leading-loose" dir="rtl" lang="ur-PK">
            سلائی: {translateFactoryTerms(sheet.stitching)}۔ تمام جوڑوں کی پیمائش اور سلائی پہلے
            نمونے پر منظور کرائیں۔
          </p>
          <p className="font-urdu text-sm leading-loose" dir="rtl" lang="ur-PK">
            پرنٹ اور کڑھائی:{" "}
            {translateFactoryTerms(sheet.addLogo ? sheet.logoPlacement : "not requested")}۔ نشان کی
            جگہ ہر منظر میں درج نقاط کے مطابق رکھیں اور پیداوار سے پہلے تصدیق کریں۔
          </p>
        </section>
        {sheet.techPack && (
          <section className="mt-4 rounded-xl border border-orange-200 bg-orange-50/60 p-4 dark:border-orange-950 dark:bg-orange-950/20">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold">Tech Pack PDF · extracted specifications</p>
                <p className="font-urdu text-lg leading-loose" dir="rtl" lang="ur-PK">
                  ٹیک پیک پی ڈی ایف · نکالی گئی تفصیلات
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{sheet.techPack.sourceFile}</p>
              </div>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <UrduSpec
                label="Garment type · لباس کی قسم"
                value={sheet.techPack.garmentType ?? "Not detected · شناخت نہیں ہوئی"}
              />
              <UrduSpec label="Fabric · کپڑا" value={sheet.techPack.fabric ?? sheet.material} />
              <UrduSpec
                label="Fabric weight · کپڑے کا وزن"
                value={`${sheet.techPack.gsm ?? sheet.gsm} · گرام فی مربع میٹر`}
              />
              <UrduSpec
                label="Colors / Pantone · رنگ / پینٹون"
                value={sheet.techPack.colors.join(" · ") || "Not detected · شناخت نہیں ہوئی"}
              />
              <UrduSpec
                label="Garment measurements · لباس کی پیمائش"
                value={sheet.techPack.measurements.join(" · ") || "Not supplied · فراہم نہیں"}
              />
              <UrduSpec
                label="Size quantities · سائز کے مطابق مقدار"
                value={
                  Object.entries(sheet.techPack.sizeBreakdown)
                    .map(([size, quantity]) => `${size}: ${quantity}`)
                    .join(" · ") || "Use sample size breakdown · نمونے کی مقدار استعمال کریں"
                }
              />
              <UrduSpec
                label="Print / embroidery placement · پرنٹ / کڑھائی کی جگہ"
                value={sheet.techPack.placements.join(" · ") || "Not specified · درج نہیں"}
              />
              <UrduSpec
                label="Cutting / stitching instructions · کٹنگ / سلائی کی ہدایات"
                value={
                  sheet.techPack.instructions.join(" · ") ||
                  "See extracted source text · اصل نکالا گیا متن دیکھیں"
                }
              />
            </div>
            <p className="mt-2 font-urdu text-sm leading-loose" dir="rtl" lang="ur-PK">
              لباس کی قسم: {garmentTypeUrdu(sheet.techPack.garmentType)}
            </p>
            {sheet.techPack.instructions.length > 0 && (
              <p className="mt-2 font-urdu text-sm leading-loose" dir="rtl" lang="ur-PK">
                سلائی کی ہدایات: {translateFactoryTerms(sheet.techPack.instructions.join("؛ "))}
              </p>
            )}
            {sheet.techPack.placements.length > 0 && (
              <p className="font-urdu text-sm leading-loose" dir="rtl" lang="ur-PK">
                پرنٹ اور کڑھائی کی جگہ:{" "}
                {translateFactoryTerms(sheet.techPack.placements.join("؛ "))}
              </p>
            )}
            <p className="mt-3 font-urdu text-sm leading-loose" dir="rtl" lang="ur-PK">
              تمام سائز اور مقدار اصل ٹیک پیک کے مطابق رکھیں۔ کپڑے، رنگ اور پینٹون کی تفصیلات تبدیل
              نہ کریں؛ کسی ابہام کی صورت میں پیداوار سے پہلے خریدار سے تصدیق کریں۔
            </p>
            <details className="mt-3">
              <summary className="cursor-pointer text-xs font-semibold">
                Extracted PDF text · اصل PDF متن
              </summary>
              <pre className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap rounded-lg bg-white p-3 text-xs dark:bg-slate-900 print:max-h-none print:overflow-visible">
                {sheet.techPack.rawText}
              </pre>
            </details>
          </section>
        )}
        <div className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-4 text-sm dark:bg-slate-800 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">
              Construction details
            </p>
            <p className="mt-1 font-semibold">
              {sheet.sleeveLength} · {sheet.sleeveStyle} · {sheet.cuffStyle} ·{" "}
              {sheet.addPanels ? sheet.panelStyle : "No panels"} ·{" "}
              {sheet.addStripes
                ? `${sheet.stripeStyle} (${sheet.stripeWidth === 3 ? "Thin Piping" : "Bold Stripe"})`
                : "No stripes"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Sleeve {sheet.customizeSleeves ? sheet.sleeveColor.hex : "default"} · collar/cuff{" "}
              {sheet.cuffColor.hex} · panel {sheet.addPanels ? sheet.panelColor.hex : "off"} ·
              stripe {sheet.addStripes ? sheet.stripeColor.hex : "off"}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">Technical views</p>
            <p className="mt-1 font-semibold">
              {sheet.viewSpecs.join(" & ")} · preview: {sheet.view}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Back print:{" "}
              {sheet.addBackPrint
                ? `${sheet.backName || "No name"} · ${sheet.backNumber || "No number"}`
                : "not requested"}{" "}
              · logo: {sheet.addLogo ? sheet.logoPlacement : "not requested"}
            </p>
            {sheet.addLogo && sheet.logoDataUrl && (
              <img
                src={sheet.logoDataUrl}
                alt="Uploaded logo artwork"
                className="mt-2 h-12 max-w-28 object-contain"
              />
            )}
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Material & GSM
              </p>
              <p className="font-semibold">
                {sheet.material} · {sheet.gsm}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Stitching spec
              </p>
              <p className="font-semibold">{sheet.stitching}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Color references · closest Pantone
              </p>
              <div className="mt-1 flex flex-wrap gap-2">
                {[
                  ["Body", sheet.primary],
                  ["Collar / cuff", sheet.trim],
                  ["Sleeve", sheet.customizeSleeves ? sheet.sleeveColor : sheet.primary],
                  ["Panel", sheet.addPanels ? sheet.panelColor : sheet.primary],
                  ["Stripe", sheet.addStripes ? sheet.stripeColor : sheet.primary],
                ].map(([label, color]) => {
                  const colorSpec = color as ColorSpec;
                  return (
                    <span
                      key={label as string}
                      className="inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-xs"
                    >
                      <i
                        className="size-3 rounded-full border"
                        style={{ backgroundColor: colorSpec.hex }}
                      />
                      {label as string}: {colorSpec.hex} · {colorSpec.pantone}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">
              Size breakdown ·{" "}
              {sheet.techPack && Object.keys(sheet.techPack.sizeBreakdown).length
                ? "tech pack quantities"
                : "sample run"}
            </p>
            <div className="mt-2 grid grid-cols-5 overflow-hidden rounded-lg border text-center text-xs">
              {Object.entries(sheet.sizeBreakdown).map(([size, quantity]) => (
                <div key={size} className="border-r last:border-0">
                  <p className="bg-slate-100 px-1 py-2 font-bold dark:bg-slate-800">{size}</p>
                  <p className="px-1 py-2 tabular-nums">{quantity}</p>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Minimum order: {productTemplate.moq} pcs · Estimated lead: {estimatedLeadTime}
            </p>
          </div>
        </div>
        <div className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-4 dark:bg-slate-800 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">
              Estimated FOB · per piece
            </p>
            <p className="mt-1 text-xl font-extrabold text-[#FF6A00]">
              ${sheet.fobUsd.toFixed(2)} USD
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">
              Karigar labor · per piece
            </p>
            <p className="mt-1 text-xl font-extrabold">PKR {sheet.laborPkr.toLocaleString()}</p>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Indicative sample estimate only. Confirm final material, Pantone match, stitching, and FOB
          price with the factory before production.
        </p>
      </div>
      <style>{`@media print { body * { visibility: hidden !important; } #maker-sheet-print, #maker-sheet-print * { visibility: visible !important; } #maker-sheet-print { position: absolute; inset: 0 auto auto 0; width: 100%; border: 0 !important; color: #0B1120 !important; background: white !important; } #maker-sheet-print [dir="rtl"] { font-family: "Noto Nastaliq Urdu", serif; } #maker-sheet-print details:not([open]) > :not(summary) { display: block !important; } }`}</style>
      <div className="mt-4 flex flex-wrap gap-2 print:hidden">
        {!hideFloorAction && (
          <Button className="bg-[#FF6A00] text-white hover:bg-orange-500" onClick={sendToMakerFloor}>
            <ArrowRight className="mr-2 size-4" />
            Send to Door C (Karigar Floor)
          </Button>
        )}
        <Button variant="outline" onClick={() => void copySummary()}>
          Copy WhatsApp Buyer Summary
        </Button>
        <Button variant="outline" onClick={download}>
          <Download className="mr-2 size-4" />
          Download spec
        </Button>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer className="mr-2 size-4" />
          Print / Save PDF
        </Button>
      </div>
    </section>
  );
}

export function ProductCustomizer({
  submitLabel = "Generate Maker Sheet & Buyer Quote",
  initialProductId,
}: {
  submitLabel?: string;
  initialProductId?: string;
}) {
  const initialGarment =
    garments.find((item) => item.id === initialProductId) ?? garments[0];
  const [garmentId, setGarmentId] = useState(initialGarment.id);
  const [category, setCategory] = useState<ProductCategory>(initialGarment.category);
  const [customStyle, setCustomStyle] = useState(false);
  const [customStyleName, setCustomStyleName] = useState("Custom product style");
  const selectedGarment = garments.find((item) => item.id === garmentId) ?? garments[0];
  const garment: Garment = customStyle
    ? {
        ...selectedGarment,
        id: "custom-style",
        name: customStyleName.trim() || "Custom product style",
        shortName: customStyleName.trim() || "Custom product style",
        category,
      }
    : selectedGarment;
  const categoryGarments = garments.filter((item) => item.category === category);
  const [materialIndex, setMaterialIndex] = useState(0);
  const material = garment.materials[materialIndex] ?? garment.materials[0];
  const [primary, setPrimary] = useState("#165DCE");
  const [trim, setTrim] = useState("#F5F5F4");
  const [accent, setAccent] = useState("#FF6A00");
  const [sleeveColor, setSleeveColor] = useState("#165DCE");
  const [cuffColor, setCuffColor] = useState("#F5F5F4");
  const [panelColor, setPanelColor] = useState("#14213D");
  const [stripeColor, setStripeColor] = useState("#FF6A00");
  const [customizeSleeves, setCustomizeSleeves] = useState(false);
  const [addPanels, setAddPanels] = useState(false);
  const [addStripes, setAddStripes] = useState(false);
  const [addLogo, setAddLogo] = useState(false);
  const [addBackPrint, setAddBackPrint] = useState(false);
  const [sleeveLength, setSleeveLength] = useState<SleeveLength>(defaultSleeveLength(initialGarment.id));
  const [sleeveStyle, setSleeveStyle] = useState<SleeveStyle>("Set-In Sleeve (Standard)");
  const [cuffStyle, setCuffStyle] = useState<CuffStyle>("Ribbed Knit Cuff");
  const [panelStyle, setPanelStyle] = useState<PanelStyle>("Side Mesh Panels");
  const [stripeStyle, setStripeStyle] = useState<StripeStyle>("Shoulder Piping");
  const [stripeWidth, setStripeWidth] = useState(3);
  const [brand, setBrand] = useState("APEX");
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [logoByView, setLogoByView] = useState<Record<GarmentView, LogoViewSpec>>({
    Front: { placement: "Left Chest", x: -0.2, y: 0.36, size: 38, rotation: 0 },
    Back: { placement: "Back", x: 0, y: 0.3, size: 38, rotation: 0 },
    "Left Sleeve": { placement: "Left Sleeve", x: 0, y: 0.25, size: 38, rotation: 0 },
    "Right Sleeve": { placement: "Right Sleeve", x: 0, y: 0.25, size: 38, rotation: 0 },
  });
  const [backName, setBackName] = useState("");
  const [backNumber, setBackNumber] = useState("");
  const [view, setView] = useState<GarmentView>("Front");
  const [photosByProduct, setPhotosByProduct] = useState<
    Record<string, Partial<Record<GarmentView, string>>>
  >({});
  const [masksByProduct, setMasksByProduct] = useState<
    Record<string, Partial<Record<GarmentView, ProductMasks>>>
  >({});
  const photoByView = photosByProduct[garment.id] ?? {};
  const masksByView = masksByProduct[garment.id] ?? {};
  const [activeZone, setActiveZone] = useState<Zone>("Body");
  const [sheet, setSheet] = useState<MakerSheetSpec | null>(null);
  const [shareSheet, setShareSheet] = useState<MakerSheetSpec | null>(null);
  const [shareLink, setShareLink] = useState("");
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [productPreviewOpen, setProductPreviewOpen] = useState(false);
  const [readOnlyPreview, setReadOnlyPreview] = useState<MakerSheetSpec | null>(null);
  const [invalidPreview, setInvalidPreview] = useState(false);
  const [techPack, setTechPack] = useState<TechPackDetails | null>(null);
  const [isExtractingPdf, setIsExtractingPdf] = useState(false);
  const currentLogo = logoByView[view];
  useEffect(() => {
    setSleeveLength(defaultSleeveLength(garmentId));
  }, [garmentId]);
  const listedProduct = products.find((item) => item.garmentId === garment.id);
  const productTemplate = createProductTemplate(
    {
      id: garment.id,
      name: garment.name,
      category,
      moq: listedProduct?.moq ?? minOrderQuantity,
      basePrice: material.fobUsd,
    },
    photoByView,
    masksByView,
  );
  const updateCurrentLogo = (patch: Partial<LogoViewSpec>) => {
    setLogoByView((current) => ({ ...current, [view]: { ...current[view], ...patch } }));
    setSheet(null);
  };

  useEffect(() => {
    const marker = "#buyer-preview=";
    if (!window.location.hash.startsWith(marker)) return;
    try {
      const payload = JSON.parse(decodeURIComponent(window.location.hash.slice(marker.length)));
      if (!isShareableMakerSheet(payload)) throw new Error("Invalid preview data");
      setReadOnlyPreview(payload);
    } catch (error) {
      console.error("Could not read shared buyer preview", error);
      setInvalidPreview(true);
    }
  }, []);

  const updateZone = (zone: Zone) => {
    setActiveZone(zone);
    const editor = document.getElementById(
      `editor-${zone === "Back Print" ? "backprint" : zone.includes("Sleeve") ? "sleeves" : zone.toLowerCase()}`,
    );
    if (editor && typeof editor.scrollIntoView === "function") {
      editor.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };
  const editorClass = (zone: Zone) => {
    const active =
      activeZone === zone ||
      (zone === "Sleeves" && (activeZone === "Left Sleeve" || activeZone === "Right Sleeve"));
    return `rounded-xl border p-3 transition ${active ? "border-[#FF6A00] bg-orange-50/70 ring-2 ring-[#FF6A00]/20 dark:bg-orange-950/20" : "border-slate-200 dark:border-slate-700"}`;
  };
  const renderChoices = <T extends string>(
    options: readonly T[],
    selected: T,
    onSelect: (value: T) => void,
    zone: Zone,
  ) => (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <Button
          key={option}
          type="button"
          size="sm"
          variant={selected === option ? "default" : "outline"}
          aria-pressed={selected === option}
          onClick={() => {
            onSelect(option);
            updateZone(zone);
            setSheet(null);
          }}
        >
          {option}
        </Button>
      ))}
    </div>
  );
  const uploadLogo = (file: File | undefined) => {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/svg+xml"].includes(file.type)) {
      toast.error("Choose a PNG, SVG, or JPG image for the logo.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Logo images must be 2 MB or smaller.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        toast.error("Could not read the selected logo image.");
        return;
      }
      setLogoDataUrl(reader.result);
      setSheet(null);
      toast.success("Logo artwork added to the mockup");
    };
    reader.onerror = () => {
      console.error("Could not read uploaded logo", reader.error);
      toast.error("Could not read the selected logo image.");
    };
    reader.readAsDataURL(file);
  };
  const uploadProductPhoto = (file: File | undefined) => {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      toast.error("Choose a PNG, JPG, or WebP product photo.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Product photos must be 5 MB or smaller.");
      return;
    }
    const targetProductId = garment.id;
    const targetView = view;
    void compressProductPhoto(file).then(
      (imageData) => {
        setPhotosByProduct((current) => ({
          ...current,
          [targetProductId]: { ...current[targetProductId], [targetView]: imageData },
        }));
        setSheet(null);
        toast.success(`${targetView} product photo added`);
      },
      (error: unknown) => {
        console.error("Could not prepare uploaded product photo", error);
        toast.error(
          error instanceof Error ? error.message : "Could not read the selected product photo.",
        );
      },
    );
  };
  const uploadZoneMask = (zone: GarmentZone, file: File | undefined) => {
    if (!file) return;
    if (file.type !== "image/png") {
      toast.error("Zone masks must be transparent PNG files.");
      return;
    }
    if (file.size > 512 * 1024) {
      toast.error("Zone masks must be 512 KB or smaller.");
      return;
    }
    const targetProductId = garment.id;
    const targetView = view;
    const reader = new FileReader();
    reader.onload = () => {
      const imageData = reader.result;
      if (typeof imageData !== "string") {
        toast.error("Could not read the selected zone mask.");
        return;
      }
      setMasksByProduct((current) => ({
        ...current,
        [targetProductId]: {
          ...current[targetProductId],
          [targetView]: {
            ...current[targetProductId]?.[targetView],
            [zone]: imageData,
          },
        },
      }));
      setSheet(null);
      toast.success(`${zone} color mask added for ${targetView}`);
    };
    reader.onerror = () => {
      console.error("Could not read uploaded color mask", reader.error);
      toast.error("Could not read the selected zone mask.");
    };
    reader.readAsDataURL(file);
  };
  const uploadTechPack = async (file: File | undefined) => {
    if (!file) return;
    setIsExtractingPdf(true);
    setSheet(null);
    try {
      const { extractTechPackPdf } = await import("@/lib/tech-pack-pdf");
      const extracted = await extractTechPackPdf(file);
      setTechPack(extracted);
      const garmentType = extracted.garmentType ?? "";
      const typeMatchers: Partial<Record<Garment["id"], RegExp>> = {
        "zip-hoodie": /\bzip[- ]?up hoodie\b/i,
        hoodie: /\bpullover hoodie\b/i,
        tee: /\b(?:t[- ]?shirt|tee)\b/i,
        polo: /\bpolo(?: shirt)?\b/i,
        sweatshirt: /\bsweatshirt\b/i,
        "cargo-jogger": /\b(?:cargo|jogger) pants\b/i,
        "basketball-set": /\bbasketball\b/i,
        "soccer-kit": /\b(?:soccer kit|football kit|soccer jersey)\b/i,
        "hockey-jersey": /\b(?:hockey|american football) jersey\b/i,
        track: /\btracksuit|track jacket\b/i,
        compression: /\b(?:compression|rashguard|gym top)\b/i,
        "biker-jacket": /\b(?:biker|moto) jacket\b/i,
        "varsity-jacket": /\b(?:varsity|bomber) jacket\b/i,
        "racing-suit": /\bracing suit\b/i,
        "boxing-gloves": /\bboxing gloves?\b/i,
        duffel: /\b(?:gym|duffel) bag\b/i,
        football: /\bfootball jersey\b/i,
      };
      const detectedGarment = garments.find((item) => typeMatchers[item.id]?.test(garmentType));
      const targetGarment = detectedGarment ?? garment;
      if (detectedGarment) {
        setGarmentId(detectedGarment.id);
        setCategory(detectedGarment.category);
      }
      const detectedGsm = extracted.gsm?.match(/\d{2,3}/)?.[0];
      const materialMatch = targetGarment.materials.findIndex((option) => {
        const labelMatches = extracted.fabric
          ?.toLowerCase()
          .split(/[^a-z0-9]+/)
          .filter((word) => word.length > 3)
          .some((word) => option.label.toLowerCase().includes(word));
        return Boolean(labelMatches) || Boolean(detectedGsm && option.gsm.startsWith(detectedGsm));
      });
      setMaterialIndex(materialMatch >= 0 ? materialMatch : 0);
      toast.success(
        materialMatch >= 0
          ? "Tech pack extracted; matching fabric selected."
          : "Tech pack extracted; review its fabric details against the available materials.",
      );
    } catch (error) {
      console.error("Could not extract uploaded tech pack", error);
      toast.error(error instanceof Error ? error.message : "Could not read the tech pack PDF.");
    } finally {
      setIsExtractingPdf(false);
    }
  };
  const chooseLogoPlacement = (next: LogoPlacementName) => {
    const targetView =
      next === "Left Sleeve" ||
      next === "Right Sleeve"
        ? next
        : next === "Back"
          ? "Back"
          : "Front";
    const position = {
      placement: next,
      x: next === "Left Chest" ? -0.2 : 0,
      y:
        next === "Back"
          ? 0.3
          : next.includes("Sleeve")
            ? 0.25
            : next.includes("Side")
              ? 0.12
              : 0.36,
    };
    setView(targetView);
    setLogoByView((current) => ({
      ...current,
      [targetView]: { ...current[targetView], ...position },
    }));
    setSheet(null);
  };
  const placeLogoAt = (
    next: (typeof logoPlacements)[number],
    x: number,
    y: number,
    surface: GarmentSurface,
  ) => {
    setLogoByView((current) => ({
      ...current,
      [surface]: { ...current[surface], placement: next, x, y },
    }));
    setView(surface);
    setSheet(null);
  };

  const buildSheet = (): MakerSheetSpec => ({
    sku: newSku(),
    garmentId: productTemplate.id,
    product: productTemplate.name,
    category: productTemplate.category,
    moq: productTemplate.moq,
    basePrice: productTemplate.basePrice,
    brand: brand.trim(),
    primary: getColorSpec(primary),
    trim: getColorSpec(cuffColor),
    accent: getColorSpec(accent),
    material: material.label,
    gsm: material.gsm,
    stitching: material.stitch,
    logoPlacement: currentLogo.placement,
    logoDataUrl,
    logoSize: currentLogo.size,
    logoPositionX: currentLogo.x,
    logoPositionY: currentLogo.y,
    logoRotation: currentLogo.rotation,
    logoSurface: view,
    logoPlacements: { ...logoByView },
    photoByView: { ...photoByView },
    masksByView: { ...masksByView },
    customizeSleeves,
    sleeveLength,
    sleeveStyle,
    cuffStyle,
    sleeveColor: getColorSpec(sleeveColor),
    cuffColor: getColorSpec(cuffColor),
    addPanels,
    panelStyle,
    panelColor: getColorSpec(panelColor),
    addStripes,
    stripeStyle,
    stripeColor: getColorSpec(stripeColor),
    stripeWidth,
    addLogo,
    addBackPrint,
    backName: backName.trim(),
    backNumber: backNumber.trim(),
    view,
    viewSpecs: garment.id === "custom-style" ? GARMENT_VIEWS : getProductViews(garment.id),
    sizeBreakdown: { ...sizeBreakdown, ...techPack?.sizeBreakdown },
    fobUsd: material.fobUsd,
    laborPkr: material.laborPkr,
    techPack,
  });
  const persistMakerSheet = (draft: MakerSheetSpec) => {
    try {
      window.localStorage.setItem("kitflow-latest-maker-sheet", JSON.stringify(draft));
    } catch (error) {
      console.error("Could not save the latest maker sheet", error);
      toast.error("The sheet is ready, but could not be saved for the Maker portal.");
    }
  };
  const generate = () => {
    const draft = buildSheet();
    setSheet(draft);
    persistMakerSheet(draft);
    toast.success("Maker sheet and buyer quote generated");
  };
  const openSharePreview = () => {
    const draft = buildSheet();
    const encoded = encodeURIComponent(JSON.stringify(draft));
    if (encoded.length > 60_000) {
      toast.error(
        "This preview is too large to share in a URL. Remove or reduce the uploaded logo artwork.",
      );
      return;
    }
    setShareSheet(draft);
    setShareLink(`${window.location.origin}${window.location.pathname}#buyer-preview=${encoded}`);
    setShareDialogOpen(true);
  };
  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      toast.success("Read-only preview link copied");
    } catch (error) {
      console.error("Could not copy buyer preview link", error);
      toast.error("Clipboard access failed. Copy the preview link from the field.");
    }
  };

  if (readOnlyPreview) {
    return (
      <section className="mx-auto mt-6 max-w-6xl rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF6A00]">
          Shared buyer preview · Read only
        </p>
        <h1 className="mt-1 text-2xl font-extrabold">{readOnlyPreview.product}</h1>
        <p className="text-sm text-muted-foreground">
          {readOnlyPreview.sku} · {readOnlyPreview.brand || "Unbranded sample"} ·{" "}
          {readOnlyPreview.material} · {readOnlyPreview.gsm}
        </p>
        <div className="mt-4">
          <ReadOnlyBuyerPreview sheet={readOnlyPreview} />
        </div>
      </section>
    );
  }
  if (invalidPreview) {
    return (
      <section className="mx-auto mt-6 max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-xl font-bold">Preview link is invalid or incomplete</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ask the buyer to generate a new preview link.
        </p>
      </section>
    );
  }

  return (
    <section className="mt-6" aria-labelledby="product-customizer-title">
      <div className="mb-4">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF6A00]">
          Interactive garment tech-pack studio
        </p>
        <h2
          id="product-customizer-title"
          className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white"
        >
          Garment Studio & Tech Pack
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Configure product construction and colors, place artwork, and share bilingual factory
          specifications.
        </p>
      </div>
      <div className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:p-6">
        <div className="contents">
          <div className="order-1 grid gap-3 rounded-xl border border-[#0B1120] bg-[#0B1120] p-4 text-white sm:col-span-2 sm:grid-cols-2">
            <p className="text-sm font-bold sm:col-span-2">1 · Product category & item</p>
            <label className="text-sm font-semibold">
              Product category
              <Select
                value={category}
                onValueChange={(value) => {
                  const nextCategory = value as ProductCategory;
                  const firstProduct = garments.find((item) => item.category === nextCategory);
                  if (!firstProduct) {
                    toast.error("No products are available in this category.");
                    return;
                  }
                  setCategory(nextCategory);
                  setGarmentId(firstProduct.id);
                  setCustomStyle(false);
                  setMaterialIndex(0);
                  setView("Front");
                  setSheet(null);
                }}
              >
                <SelectTrigger
                  className="mt-2 h-11 border-white/20 bg-white/10 text-white"
                  aria-label="Product category"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="z-50 border-slate-700 bg-[#111827] text-white">
                  {productCategories.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            <label className="text-sm font-semibold">
              Product item
              <Select
                value={customStyle ? "custom-style" : garmentId}
                onValueChange={(value) => {
                  if (value === "custom-style") {
                    setCustomStyle(true);
                    setSheet(null);
                    return;
                  }
                  const selected = categoryGarments.find((item) => item.id === value);
                  if (!selected) {
                    toast.error("Select an item from the active product category.");
                    return;
                  }
                  setGarmentId(value);
                  setCustomStyle(false);
                  setMaterialIndex(0);
                  setView("Front");
                  setSheet(null);
                }}
              >
                <SelectTrigger
                  className="mt-2 h-11 border-white/20 bg-white/10 text-white"
                  aria-label="Product item"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="z-50 border-slate-700 bg-[#111827] text-white">
                  {categoryGarments.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                    </SelectItem>
                  ))}
                  <SelectItem value="custom-style">+ Custom Product Style</SelectItem>
                </SelectContent>
              </Select>
            </label>
            {customStyle && (
              <label className="text-sm font-semibold">
                Custom style name
                <Input
                  className="mt-2 h-11 bg-white text-slate-950"
                  value={customStyleName}
                  onChange={(event) => {
                    setCustomStyleName(event.currentTarget.value);
                    setSheet(null);
                  }}
                  maxLength={80}
                />
              </label>
            )}
          </div>
          <label className="order-2 text-sm font-semibold sm:col-span-2">
            2 · Fabric / material & GSM
            <Select
              value={String(materialIndex)}
              onValueChange={(value) => {
                setMaterialIndex(Number(value));
                setSheet(null);
              }}
            >
              <SelectTrigger className="mt-2 h-11" aria-label="Fabric GSM or material">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="z-50 border-slate-700 bg-[#111827] text-white">
                {garment.materials.map((option, index) => (
                  <SelectItem key={option.label} value={String(index)}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <div className="order-3 sm:col-span-2">
            <p className="mb-2 text-sm font-bold">3 · Live mockup studio preview</p>
            <GarmentStudio3D
              garment={garment}
              visualGarmentId={selectedGarment.id}
              primary={primary}
              trim={trim}
              sleeveColor={customizeSleeves ? sleeveColor : primary}
              cuffColor={cuffColor}
              panelColor={panelColor}
              stripeColor={stripeColor}
              sleeveLength={sleeveLength}
              sleeveStyle={sleeveStyle}
              cuffStyle={cuffStyle}
              panelStyle={panelStyle}
              stripeStyle={stripeStyle}
              stripeWidth={stripeWidth}
              addPanels={addPanels}
              addStripes={addStripes}
              addLogo={addLogo}
              addBackPrint={addBackPrint}
              gsm={material.gsm}
              brand={brand}
              placement={currentLogo.placement}
              logoDataUrl={logoDataUrl}
              logo={{
                size: currentLogo.size,
                x: currentLogo.x,
                y: currentLogo.y,
                rotation: currentLogo.rotation,
              }}
              backName={backName}
              backNumber={backNumber}
              view={view}
              activeZone={activeZone}
              photo={productTemplate.views[view] ?? null}
              masks={productTemplate.masks[view] ?? {}}
              onPhotoUpload={uploadProductPhoto}
              onMaskUpload={uploadZoneMask}
              onZoneSelect={updateZone}
              onViewChange={(next) => {
                setView(next);
                setSheet(null);
              }}
              onLogoPlace={placeLogoAt}
              onLogoRotate={(rotation) => updateCurrentLogo({ rotation })}
            />
          </div>
          <fieldset
            id="editor-body"
            className={`${editorClass("Body")} order-4`}
            onFocus={() => setActiveZone("Body")}
          >
            <legend className="px-1 text-sm font-semibold">Body color</legend>
            <ColorControl
              label="Primary body color"
              value={primary}
              onChange={(value) => {
                setPrimary(value);
                setActiveZone("Body");
                setSheet(null);
              }}
            />
          </fieldset>
          <fieldset
            id="editor-collar"
            className={`${editorClass("Collar")} order-4`}
            onFocus={() => setActiveZone("Collar")}
          >
            <legend className="px-1 text-sm font-semibold">Collar / cuff color</legend>
            <ColorControl
              label="Collar and cuff color"
              value={cuffColor}
              onChange={(value) => {
                setTrim(value);
                setCuffColor(value);
                setActiveZone("Collar");
                setSheet(null);
              }}
            />
          </fieldset>
          <div className="order-4 space-y-3 sm:col-span-2">
            <fieldset id="editor-sleeves" className={`${editorClass("Sleeves")} space-y-3`}>
              <legend className="px-1 text-sm font-semibold">Sleeve options</legend>
              <label className="flex items-center justify-between gap-3 text-sm font-semibold">
                Customize Sleeves
                <Switch
                  checked={customizeSleeves}
                  onCheckedChange={(checked) => {
                    setCustomizeSleeves(checked);
                    setSheet(null);
                  }}
                  aria-label="Customize Sleeves"
                />
              </label>
              <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-slate-700">
                <p className="text-sm font-semibold">Sleeve length</p>
                {renderChoices(sleeveLengths, sleeveLength, setSleeveLength, "Sleeves")}
                <p className="text-sm font-semibold">Sleeve construction</p>
                {renderChoices(sleeveStyles, sleeveStyle, setSleeveStyle, "Sleeves")}
                <p className="text-sm font-semibold">Cuff finish</p>
                {renderChoices(cuffStyles, cuffStyle, setCuffStyle, "Sleeves")}
                {customizeSleeves && (
                  <ColorControl
                    label="Sleeve color"
                    value={sleeveColor}
                    onChange={(value) => {
                      setSleeveColor(value);
                      setActiveZone("Sleeves");
                      setSheet(null);
                    }}
                  />
                )}
              </div>
            </fieldset>
            <fieldset id="editor-panels" className={`${editorClass("Panels")} space-y-3`}>
              <legend className="px-1 text-sm font-semibold">Cut-and-sew options</legend>
              <label className="flex items-center justify-between gap-3 text-sm font-semibold">
                Add Cut-and-Sew Panels
                <Switch
                  checked={addPanels}
                  onCheckedChange={(checked) => {
                    setAddPanels(checked);
                    setSheet(null);
                  }}
                  aria-label="Add Cut-and-Sew Panels"
                />
              </label>
              {addPanels && (
                <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-slate-700">
                  <p className="text-sm font-semibold">Panel layout</p>
                  {renderChoices(panelStyles, panelStyle, setPanelStyle, "Panels")}
                  <ColorControl
                    label="Panel color"
                    value={panelColor}
                    onChange={(value) => {
                      setPanelColor(value);
                      setActiveZone("Panels");
                      setSheet(null);
                    }}
                  />
                </div>
              )}
            </fieldset>
            <fieldset id="editor-stripes" className={`${editorClass("Stripes")} space-y-3`}>
              <legend className="px-1 text-sm font-semibold">Stripe / piping options</legend>
              <label className="flex items-center justify-between gap-3 text-sm font-semibold">
                Add Stripes / Piping
                <Switch
                  checked={addStripes}
                  onCheckedChange={(checked) => {
                    setAddStripes(checked);
                    setSheet(null);
                  }}
                  aria-label="Add Stripes / Piping"
                />
              </label>
              {addStripes && (
                <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-slate-700">
                  <p className="text-sm font-semibold">Stripe style</p>
                  {renderChoices(stripeStyles, stripeStyle, setStripeStyle, "Stripes")}
                  <ColorControl
                    label="Stripe color"
                    value={stripeColor}
                    onChange={(value) => {
                      setStripeColor(value);
                      setActiveZone("Stripes");
                      setSheet(null);
                    }}
                  />
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Stripe width">
                    {(
                      [
                        ["Thin Piping", 3],
                        ["Bold Stripe", 8],
                      ] as const
                    ).map(([label, width]) => (
                      <Button
                        key={label}
                        type="button"
                        size="sm"
                        variant={stripeWidth === width ? "default" : "outline"}
                        aria-pressed={stripeWidth === width}
                        onClick={() => {
                          setStripeWidth(width);
                          setActiveZone("Stripes");
                          setSheet(null);
                        }}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </fieldset>
            <div id="editor-logo" className={`${editorClass("Logo")} space-y-3`}>
              <label className="flex items-center justify-between gap-3 text-sm font-semibold">
                Add Brand Logo
                <Switch
                  checked={addLogo}
                  onCheckedChange={(checked) => {
                    setAddLogo(checked);
                    setSheet(null);
                  }}
                  aria-label="Add Brand Logo"
                />
              </label>
              {addLogo && (
                <div className="space-y-3 border-t border-slate-200 pt-3">
                  <label htmlFor="customizer-brand" className="block text-sm font-semibold">
                    Brand name / fallback logo
                  </label>
                  <Input
                    id="customizer-brand"
                    className="h-11"
                    maxLength={24}
                    value={brand}
                    onChange={(event) => {
                      setBrand(event.target.value);
                      setActiveZone("Logo");
                      setSheet(null);
                    }}
                    placeholder="Your brand"
                  />
                  <label htmlFor="customizer-logo-upload" className="block text-sm font-semibold">
                    Upload Logo (PNG/SVG/JPG)
                  </label>
                  <input
                    id="customizer-logo-upload"
                    className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:font-semibold dark:file:bg-slate-800"
                    type="file"
                    accept="image/png,image/svg+xml,image/jpeg"
                    onChange={(event) => {
                      uploadLogo(event.currentTarget.files?.[0]);
                      event.currentTarget.value = "";
                    }}
                  />
                  {logoDataUrl && (
                    <div className="flex items-center justify-between gap-3">
                      <img
                        src={logoDataUrl}
                        alt="Uploaded logo preview"
                        className="h-12 max-w-24 object-contain"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setLogoDataUrl(null);
                          setSheet(null);
                        }}
                      >
                        Remove logo
                      </Button>
                    </div>
                  )}
                  {addLogo && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setAddLogo(false);
                        setLogoDataUrl(null);
                        setSheet(null);
                      }}
                    >
                      <Trash2 className="mr-2 size-4" />
                      Remove placed logo
                    </Button>
                  )}
                  <fieldset>
                    <legend className="mb-2 text-sm font-semibold">Logo placement</legend>
                    {renderChoices(
                      logoPlacements,
                      currentLogo.placement,
                      chooseLogoPlacement,
                      "Logo",
                    )}
                  </fieldset>
                  <label className="block text-sm font-semibold">
                    Logo size · {currentLogo.size}px
                    <input
                      aria-label="Logo size"
                      className="mt-2 block w-full accent-[#FF6A00]"
                      type="range"
                      min="20"
                      max="72"
                      step="2"
                      value={currentLogo.size}
                      onChange={(event) => {
                        updateCurrentLogo({ size: Number(event.target.value) });
                        setActiveZone("Logo");
                      }}
                    />
                  </label>
                  <label className="block text-sm font-semibold">
                    Logo horizontal position · {currentLogo.x.toFixed(2)}
                    <input
                      aria-label="Logo horizontal position"
                      className="mt-2 block w-full accent-[#FF6A00]"
                      type="range"
                      min="-100"
                      max="100"
                      value={Math.round(currentLogo.x * 100)}
                      onChange={(event) => {
                        updateCurrentLogo({ x: Number(event.target.value) / 100 });
                        setActiveZone("Logo");
                      }}
                    />
                  </label>
                  <label className="block text-sm font-semibold">
                    Logo vertical position · {currentLogo.y.toFixed(2)}
                    <input
                      aria-label="Logo vertical position"
                      className="mt-2 block w-full accent-[#FF6A00]"
                      type="range"
                      min="-90"
                      max="100"
                      value={Math.round(currentLogo.y * 100)}
                      onChange={(event) => {
                        updateCurrentLogo({ y: Number(event.target.value) / 100 });
                        setActiveZone("Logo");
                      }}
                    />
                  </label>
                  <label className="block text-sm font-semibold">
                    Logo rotation · {currentLogo.rotation}°
                    <input
                      aria-label="Logo rotation"
                      className="mt-2 block w-full accent-[#FF6A00]"
                      type="range"
                      min="-180"
                      max="180"
                      value={currentLogo.rotation}
                      onChange={(event) => {
                        updateCurrentLogo({ rotation: Number(event.target.value) });
                        setActiveZone("Logo");
                      }}
                    />
                  </label>
                </div>
              )}
            </div>
            <fieldset id="editor-backprint" className={`${editorClass("Back Print")} space-y-3`}>
              <legend className="px-1 text-sm font-semibold">Back print options</legend>
              <label className="flex items-center justify-between gap-3 text-sm font-semibold">
                Add Back Name & Number
                <Switch
                  checked={addBackPrint}
                  onCheckedChange={(checked) => {
                    setAddBackPrint(checked);
                    setSheet(null);
                  }}
                  aria-label="Add Back Name & Number"
                />
              </label>
              {addBackPrint && (
                <div className="grid gap-3 border-t border-slate-200 pt-3 sm:grid-cols-2 dark:border-slate-700">
                  <label className="text-sm font-semibold">
                    Player / Brand Name
                    <Input
                      className="mt-2 h-11"
                      maxLength={16}
                      value={backName}
                      onFocus={() => setActiveZone("Back Print")}
                      onChange={(event) => {
                        setBackName(event.target.value);
                        setSheet(null);
                      }}
                      placeholder="PLAYER NAME"
                    />
                  </label>
                  <label className="text-sm font-semibold">
                    Number
                    <Input
                      className="mt-2 h-11"
                      maxLength={3}
                      inputMode="numeric"
                      value={backNumber}
                      onFocus={() => setActiveZone("Back Print")}
                      onChange={(event) => {
                        setBackNumber(event.target.value.replace(/\D/g, ""));
                        setSheet(null);
                      }}
                      placeholder="10"
                    />
                  </label>
                </div>
              )}
            </fieldset>
          </div>
          <div
            className="order-5 rounded-xl border border-dashed border-slate-400 bg-[#0B1120] p-4 text-white shadow-sm sm:col-span-2"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              void uploadTechPack(event.dataTransfer.files[0]);
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold">Upload Tech Pack / Spec PDF</p>
                <p className="mt-1 text-xs text-slate-300">
                  Extract fabric, colors, size quantities and factory notes from text-based PDFs
                  (max 15 MB, 50 pages).
                </p>
              </div>
              <label
                htmlFor="customizer-techpack-upload"
                className={`inline-flex h-10 cursor-pointer items-center rounded-md bg-[#FF6B00] px-3 text-sm font-bold text-white transition hover:bg-orange-500 ${isExtractingPdf ? "pointer-events-none opacity-60" : ""}`}
              >
                <FileUp className="mr-2 size-4" />
                {isExtractingPdf ? "Reading PDF…" : "Choose PDF"}
              </label>
            </div>
            <input
              id="customizer-techpack-upload"
              type="file"
              accept="application/pdf,.pdf"
              disabled={isExtractingPdf}
              className="sr-only"
              onChange={(event) => {
                void uploadTechPack(event.currentTarget.files?.[0]);
                event.currentTarget.value = "";
              }}
            />
            {techPack && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2">
                <div className="min-w-0 text-xs">
                  <p className="truncate font-semibold">{techPack.sourceFile}</p>
                  <p className="mt-1 text-slate-300">
                    {techPack.fabric ?? "Fabric not detected"} ·{" "}
                    {techPack.gsm ?? "GSM not detected"}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-label="Remove uploaded tech pack"
                  className="text-white hover:bg-white/10 hover:text-white"
                  onClick={() => {
                    setTechPack(null);
                    setSheet(null);
                  }}
                >
                  <X className="size-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="mt-4 space-y-3">
        <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-3">
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">Est. unit price</p>
            <p className="text-lg font-extrabold text-[#FF6B00]">
              ${material.fobUsd.toFixed(2)} USD / pc
            </p>
            <p className="text-[11px] text-muted-foreground">Indicative FOB estimate</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">MOQ</p>
            <p className="text-lg font-extrabold">{productTemplate.moq} pcs</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">
              Production lead time
            </p>
            <p className="text-lg font-extrabold">7–10 days</p>
            <p className="text-[11px] text-muted-foreground">After approval · Sialkot export</p>
          </div>
        </div>
        <Button
          type="button"
          className="h-12 w-full bg-[#FF6A00] text-base font-bold text-white shadow-md shadow-orange-500/20 hover:bg-orange-500"
          onClick={() => {
            const draft = buildSheet();
            setSheet(draft);
            persistMakerSheet(draft);
            setProductPreviewOpen(true);
          }}
        >
          Save & View 3D Product
        </Button>
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={isExtractingPdf}
            className="h-12 w-full bg-[#FF6A00] text-base font-bold text-white hover:bg-orange-500 sm:w-auto"
            onClick={generate}
          >
            {isExtractingPdf ? "Extracting tech pack…" : submitLabel}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-12"
            disabled={isExtractingPdf}
            onClick={openSharePreview}
          >
            <Link2 className="mr-2 size-4" />
            Share Preview Link
          </Button>
        </div>
      </div>
      {sheet && <MakerSheetCard sheet={sheet} />}
      <Dialog open={productPreviewOpen} onOpenChange={setProductPreviewOpen}>
        <DialogContent className="fixed inset-0 left-0 top-0 h-[100dvh] w-full max-w-none translate-x-0 translate-y-0 gap-0 overflow-hidden rounded-none border-0 bg-[#0B1120] p-0 text-white sm:rounded-none">
          <DialogHeader className="sr-only">
            <DialogTitle>Save and view 3D product</DialogTitle>
            <DialogDescription>
              Inspect the saved garment design in an interactive 360-degree 3D preview.
            </DialogDescription>
          </DialogHeader>
          {sheet && (
            <Suspense
              fallback={
                <div className="grid h-full place-items-center text-sm text-slate-300">
                  Preparing your 3D garment…
                </div>
              }
            >
              <Garment3DPreview sheet={sheet} />
            </Suspense>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-5xl">
          <DialogHeader>
            <DialogTitle>Share read-only buyer preview</DialogTitle>
            <DialogDescription>
              Anyone with this URL can view the current mockup and buyer estimate. The link does not
              allow edits and is not stored on a server.
            </DialogDescription>
          </DialogHeader>
          {shareSheet && (
            <>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input aria-label="Buyer preview link" readOnly value={shareLink} />
                <Button type="button" onClick={() => void copyShareLink()}>
                  <Link2 className="mr-2 size-4" />
                  Copy link
                </Button>
              </div>
              <ReadOnlyBuyerPreview sheet={shareSheet} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

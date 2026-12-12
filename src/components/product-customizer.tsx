import { useState } from "react";
import { ArrowRight, Download, FileUp, Printer, X } from "lucide-react";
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
import { GARMENT_VIEWS, type GarmentSurface, type GarmentView } from "@/lib/garment-views";
import type { TechPackDetails } from "@/lib/tech-pack-pdf";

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
  materials: [MaterialOption, ...MaterialOption[]];
};

type ColorSpec = { hex: string; pantone: string };

export type MakerSheetSpec = {
  sku: string;
  product: string;
  brand: string;
  primary: ColorSpec;
  trim: ColorSpec;
  accent: ColorSpec;
  material: string;
  gsm: string;
  stitching: string;
  logoPlacement: (typeof logoPlacements)[number];
  logoDataUrl: string | null;
  logoSize: number;
  logoPositionX: number;
  logoPositionY: number;
  logoSurface: GarmentSurface;
  customizeSleeves: boolean;
  sleeveStyle: SleeveStyle;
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
  viewSpecs: typeof GARMENT_VIEWS;
  sizeBreakdown: Record<string, number>;
  fobUsd: number;
  laborPkr: number;
  techPack?: TechPackDetails | null;
};

type SleeveStyle = "Short Sleeve" | "Raglan Sleeve" | "Long Sleeve" | "Sleeveless";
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
const sleeveStyles: SleeveStyle[] = ["Short Sleeve", "Raglan Sleeve", "Long Sleeve", "Sleeveless"];
const panelStyles: PanelStyle[] = ["Side Mesh Panels", "Shoulder Yoke", "Chest Color-Block"];
const stripeStyles: StripeStyle[] = [
  "Shoulder Piping",
  "Center Racing Stripe",
  "Chest Band",
  "Double Cuff Stripes",
];
const sizeBreakdown = { S: 2, M: 4, L: 5, XL: 5, XXL: 2 };
const urduFactoryReplacements: [RegExp, string][] = [
  [/4[- ]needle/gi, "چار سوئی کی سلائی"],
  [/overlock/gi, "اوورلاک سلائی"],
  [/coverstitch/gi, "کور اسٹیچ سلائی"],
  [/flatlock/gi, "فلیٹ لاک سلائی"],
  [/stitch(?:ing)?/gi, "سلائی"],
  [/seam/gi, "جوڑ"],
  [/hem/gi, "کنارہ موڑ کر سلائی"],
  [/left chest/gi, "بائیں سینے پر"],
  [/right chest/gi, "دائیں سینے پر"],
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
    `Product: ${sheet.product} · 2D views: ${sheet.viewSpecs.join(" and ")}`,
    `Brand: ${sheet.brand || "Unbranded sample"} · logo: ${sheet.addLogo ? `${sheet.logoPlacement} at X ${sheet.logoPositionX.toFixed(2)} / Y ${sheet.logoPositionY.toFixed(2)} on ${sheet.logoSurface}${sheet.logoDataUrl ? ` · uploaded artwork · ${sheet.logoSize}px` : " · brand text"}` : "not requested"}`,
    `Back name and number: ${sheet.addBackPrint ? `${sheet.backName || "—"} / ${sheet.backNumber || "—"}` : "not requested"}`,
    `Material: ${sheet.material} · Fabric GSM: ${sheet.gsm}`,
    `Sleeve customization: ${sheet.customizeSleeves ? `${sheet.sleeveStyle} · sleeve ${sheet.sleeveColor.hex}` : "off"} · cuff ${sheet.cuffColor.hex}`,
    `Cut-and-sew panels: ${sheet.addPanels ? `${sheet.panelStyle} · ${sheet.panelColor.hex}` : "off"}`,
    `Stripes / piping: ${sheet.addStripes ? `${sheet.stripeStyle} · ${sheet.stripeColor.hex} · ${sheet.stripeWidth === 3 ? "Thin Piping" : "Bold Stripe"}` : "off"}`,
    `2D garment specifications supplied for ${sheet.viewSpecs.join(" and ")}; current view: ${sheet.view}`,
    `Stitching: ${sheet.stitching}`,
    `Colors: Body ${sheet.primary.hex} / approx. Pantone ${sheet.primary.pantone}; Collar/cuff ${sheet.trim.hex} / approx. Pantone ${sheet.trim.pantone}`,
    `Sizes (S / M / L / XL / XXL): ${Object.values(sheet.sizeBreakdown).join(" / ")}`,
    `Estimated FOB: $${sheet.fobUsd.toFixed(2)} per pc · Karigar labor: PKR ${sheet.laborPkr.toLocaleString()} per pc`,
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

function MakerSheetPreview({ sheet }: { sheet: MakerSheetSpec }) {
  return (
    <svg
      viewBox="0 0 220 250"
      role="img"
      aria-label={`${sheet.product} technical flat preview`}
      className="mx-auto h-52 w-full max-w-48"
    >
      <path
        d="M88 25 Q110 39 132 25 L150 34 Q163 39 170 51 L190 78 L172 91 L156 75 L155 181 Q154 195 140 198 L80 198 Q66 195 65 181 L64 75 L48 91 L30 78 L50 51 Q57 39 70 34 Z"
        fill={sheet.primary.hex}
        stroke="#334155"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M88 27 Q98 38 110 38 Q122 38 132 27 L128 34 Q120 43 110 43 Q100 43 92 34 Z"
        fill={sheet.trim.hex}
        stroke="#526176"
      />
      {sheet.addBackPrint && (
        <g textAnchor="middle" fill="#fff" fontFamily="sans-serif" fontWeight="700">
          <text x="110" y="91" fontSize="8">
            {sheet.backName.slice(0, 14).toUpperCase()}
          </text>
          <text x="110" y="150" fontSize="42">
            {sheet.backNumber.slice(0, 3)}
          </text>
        </g>
      )}
      {!sheet.addBackPrint && sheet.addLogo && (
        <g textAnchor="middle" fill="#fff" fontFamily="sans-serif" fontWeight="700">
          <text x="110" y="108" fontSize="8">
            {sheet.brand.slice(0, 12).toUpperCase()}
          </text>
        </g>
      )}
      <path
        d="M77 192 Q110 197 143 192 M78 196 Q110 201 142 196"
        fill="none"
        stroke="#475569"
        strokeWidth="1"
      />
    </svg>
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

function MakerSheetCard({ sheet }: { sheet: MakerSheetSpec }) {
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
    const summary = `Sample request ${sheet.sku}: ${sheet.product}, ${sheet.material}, ${sheet.gsm}. Body ${sheet.primary.pantone}; sleeves ${sheet.customizeSleeves ? sheet.sleeveStyle : "standard"}; panels ${sheet.addPanels ? sheet.panelStyle : "off"}; stripes ${sheet.addStripes ? sheet.stripeStyle : "off"}. Technical views: ${sheet.viewSpecs.join(", ")}. Back print ${sheet.addBackPrint ? `${sheet.backName || "—"} / ${sheet.backNumber || "—"}` : "off"}. Est. FOB $${sheet.fobUsd.toFixed(2)}/pc. Specs are indicative; please confirm final quote.`;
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
              {sheet.sku} · {sheet.brand || "Unbranded sample"} · logo:{" "}
              {sheet.addLogo
                ? `${sheet.logoPlacement} · X ${sheet.logoPositionX.toFixed(2)} / Y ${sheet.logoPositionY.toFixed(2)} · ${sheet.logoSurface}${sheet.logoDataUrl ? ` · uploaded artwork (${sheet.logoSize}px)` : ""}`
                : "not requested"}
            </p>
          </div>
          <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
            Factory estimate
          </Badge>
        </div>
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
              <MakerSheetPreview sheet={sheet} />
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
              {sheet.customizeSleeves ? `${sheet.sleeveStyle} sleeves` : "Standard sleeves"} ·{" "}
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
                      {label as string}: {colorSpec.pantone}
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
        <Button className="bg-[#FF6A00] text-white hover:bg-orange-500" onClick={sendToMakerFloor}>
          <ArrowRight className="mr-2 size-4" />
          Send to Door C (Karigar Floor)
        </Button>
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
}: {
  submitLabel?: string;
}) {
  const [garmentId, setGarmentId] = useState(garments[0].id);
  const garment = garments.find((item) => item.id === garmentId) ?? garments[0];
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
  const [sleeveStyle, setSleeveStyle] = useState<SleeveStyle>("Short Sleeve");
  const [panelStyle, setPanelStyle] = useState<PanelStyle>("Side Mesh Panels");
  const [stripeStyle, setStripeStyle] = useState<StripeStyle>("Shoulder Piping");
  const [stripeWidth, setStripeWidth] = useState(3);
  const [placement, setPlacement] = useState<(typeof logoPlacements)[number]>("Left Chest");
  const [brand, setBrand] = useState("APEX");
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [logoSize, setLogoSize] = useState(38);
  const [logoPositionX, setLogoPositionX] = useState(-0.2);
  const [logoPositionY, setLogoPositionY] = useState(0.36);
  const [logoSurface, setLogoSurface] = useState<GarmentSurface>("Front");
  const [backName, setBackName] = useState("");
  const [backNumber, setBackNumber] = useState("");
  const [view, setView] = useState<GarmentView>("Front");
  const [activeZone, setActiveZone] = useState<Zone>("Body");
  const [sheet, setSheet] = useState<MakerSheetSpec | null>(null);
  const [techPack, setTechPack] = useState<TechPackDetails | null>(null);
  const [isExtractingPdf, setIsExtractingPdf] = useState(false);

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
  const uploadTechPack = async (file: File | undefined) => {
    if (!file) return;
    setIsExtractingPdf(true);
    setSheet(null);
    try {
      const { extractTechPackPdf } = await import("@/lib/tech-pack-pdf");
      const extracted = await extractTechPackPdf(file);
      setTechPack(extracted);
      const detectedGarment = garments.find((item) =>
        item.id === "hoodie"
          ? /\bhoodie|sweatshirt\b/i.test(extracted.garmentType ?? "")
          : item.id === "track"
            ? /\btrack jacket\b/i.test(extracted.garmentType ?? "")
            : item.id === "compression"
              ? /\bcompression top\b/i.test(extracted.garmentType ?? "")
              : /\bjersey\b/i.test(extracted.garmentType ?? ""),
      );
      const targetGarment = detectedGarment ?? garment;
      if (detectedGarment) setGarmentId(detectedGarment.id);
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
  const chooseLogoPlacement = (next: (typeof logoPlacements)[number]) => {
    setPlacement(next);
    setLogoPositionX(
      next === "Left Chest"
        ? -0.2
        : next === "Left Sleeve" || next === "Sleeve"
          ? -0.9
          : next === "Right Sleeve"
            ? 0.9
            : 0,
    );
    setLogoPositionY(
      next === "Back" ? 0.3 : next.includes("Sleeve") || next === "Sleeve" ? -0.1 : 0.36,
    );
    setLogoSurface(next === "Back" ? "Back" : "Front");
    setSheet(null);
  };
  const placeLogoAt = (
    next: (typeof logoPlacements)[number],
    x: number,
    y: number,
    surface: GarmentSurface,
  ) => {
    setPlacement(next);
    setLogoPositionX(x);
    setLogoPositionY(y);
    setLogoSurface(surface);
    setSheet(null);
  };

  const generate = () => {
    setSheet({
      sku: newSku(),
      product: garment.name,
      brand: brand.trim(),
      primary: getColorSpec(primary),
      trim: getColorSpec(cuffColor),
      accent: getColorSpec(accent),
      material: material.label,
      gsm: material.gsm,
      stitching: material.stitch,
      logoPlacement: placement,
      logoDataUrl,
      logoSize,
      logoPositionX,
      logoPositionY,
      logoSurface,
      customizeSleeves,
      sleeveStyle,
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
      viewSpecs: GARMENT_VIEWS,
      sizeBreakdown:
        techPack && Object.keys(techPack.sizeBreakdown).length
          ? techPack.sizeBreakdown
          : sizeBreakdown,
      fobUsd: material.fobUsd,
      laborPkr: material.laborPkr,
      techPack,
    });
    toast.success("Maker sheet and buyer quote generated");
  };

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
          Drag to rotate the technical flat, place artwork on the garment, and share construction
          specifications with your factory.
        </p>
      </div>
      <div className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)] lg:p-6">
        <div className="grid content-start gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold sm:col-span-2">
            Base garment template
            <Select
              value={garmentId}
              onValueChange={(value) => {
                setGarmentId(value);
                setMaterialIndex(0);
                setSheet(null);
              }}
            >
              <SelectTrigger className="mt-2 h-11" aria-label="Base garment template">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {garments.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <fieldset
            id="editor-body"
            className={editorClass("Body")}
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
            className={editorClass("Collar")}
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
          <div className="space-y-3 sm:col-span-2">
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
              {customizeSleeves && (
                <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-slate-700">
                  <p className="text-sm font-semibold">Sleeve style</p>
                  {renderChoices(sleeveStyles, sleeveStyle, setSleeveStyle, "Sleeves")}
                  <ColorControl
                    label="Sleeve color"
                    value={sleeveColor}
                    onChange={(value) => {
                      setSleeveColor(value);
                      setActiveZone("Sleeves");
                      setSheet(null);
                    }}
                  />
                </div>
              )}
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
                    {[
                      ["Thin Piping", 3],
                      ["Bold Stripe", 8],
                    ].map(([label, width]) => (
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
                  <fieldset>
                    <legend className="mb-2 text-sm font-semibold">Logo placement</legend>
                    {renderChoices(logoPlacements, placement, chooseLogoPlacement, "Logo")}
                  </fieldset>
                  <label className="block text-sm font-semibold">
                    Logo size · {logoSize}px
                    <input
                      aria-label="Logo size"
                      className="mt-2 block w-full accent-[#FF6A00]"
                      type="range"
                      min="20"
                      max="72"
                      step="2"
                      value={logoSize}
                      onChange={(event) => {
                        setLogoSize(Number(event.target.value));
                        setActiveZone("Logo");
                        setSheet(null);
                      }}
                    />
                  </label>
                  <label className="block text-sm font-semibold">
                    Logo horizontal position · {logoPositionX.toFixed(2)}
                    <input
                      aria-label="Logo horizontal position"
                      className="mt-2 block w-full accent-[#FF6A00]"
                      type="range"
                      min="-100"
                      max="100"
                      value={Math.round(logoPositionX * 100)}
                      onChange={(event) => {
                        setLogoPositionX(Number(event.target.value) / 100);
                        setActiveZone("Logo");
                        setSheet(null);
                      }}
                    />
                  </label>
                  <label className="block text-sm font-semibold">
                    Logo vertical position · {logoPositionY.toFixed(2)}
                    <input
                      aria-label="Logo vertical position"
                      className="mt-2 block w-full accent-[#FF6A00]"
                      type="range"
                      min="-90"
                      max="100"
                      value={Math.round(logoPositionY * 100)}
                      onChange={(event) => {
                        setLogoPositionY(Number(event.target.value) / 100);
                        setActiveZone("Logo");
                        setSheet(null);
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
            className="rounded-xl border border-dashed border-slate-400 bg-[#0B1120] p-4 text-white shadow-sm sm:col-span-2"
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
          <label className="text-sm font-semibold sm:col-span-2">
            Fabric / material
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
              <SelectContent>
                {garment.materials.map((option, index) => (
                  <SelectItem key={option.label} value={String(index)}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
        </div>
        <div className="lg:sticky lg:top-4 lg:self-start">
          <GarmentStudio3D
            garment={garment}
            primary={primary}
            trim={trim}
            sleeveColor={customizeSleeves ? sleeveColor : primary}
            cuffColor={cuffColor}
            panelColor={panelColor}
            stripeColor={stripeColor}
            sleeveStyle={customizeSleeves ? sleeveStyle : "Short Sleeve"}
            panelStyle={panelStyle}
            stripeStyle={stripeStyle}
            stripeWidth={stripeWidth}
            addPanels={addPanels}
            addStripes={addStripes}
            addLogo={addLogo}
            addBackPrint={addBackPrint}
            gsm={material.gsm}
            brand={brand}
            placement={placement}
            logoDataUrl={logoDataUrl}
            logoSize={logoSize}
            logoPositionX={logoPositionX}
            logoPositionY={logoPositionY}
            logoSurface={logoSurface}
            backName={backName}
            backNumber={backNumber}
            view={view}
            activeZone={activeZone}
            onZoneSelect={updateZone}
            onViewChange={(next) => {
              setView(next);
              setSheet(null);
            }}
            onLogoPlace={placeLogoAt}
          />
        </div>
      </div>
      <div className="mt-4">
        <Button
          disabled={isExtractingPdf}
          className="h-12 w-full bg-[#FF6A00] text-base font-bold text-white hover:bg-orange-500 sm:w-auto"
          onClick={generate}
        >
          {isExtractingPdf ? "Extracting tech pack…" : submitLabel}
        </Button>
      </div>
      {sheet && <MakerSheetCard sheet={sheet} />}
    </section>
  );
}

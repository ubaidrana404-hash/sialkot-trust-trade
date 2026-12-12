import { useState, type KeyboardEvent } from "react";
import { ArrowRight, Download, Printer } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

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
  viewSpecs: ["Front", "Back"];
  sizeBreakdown: Record<string, number>;
  fobUsd: number;
  laborPkr: number;
};

type SleeveStyle = "Short Sleeve" | "Raglan Sleeve" | "Long Sleeve" | "Sleeveless";
type PanelStyle = "Side Mesh Panels" | "Shoulder Yoke" | "Chest Color-Block";
type StripeStyle = "Shoulder Piping" | "Center Racing Stripe" | "Chest Band" | "Double Cuff Stripes";
type GarmentView = "Front" | "Back";
type Zone = "Body" | "Sleeves" | "Panels" | "Stripes" | "Collar" | "Logo" | "Back Print";

const garments: [Garment, ...Garment[]] = [
  {
    id: "football",
    name: "Football Jersey",
    shortName: "Football jersey",
    materials: [
      { label: "140 GSM Polyester Interlock", gsm: "140 GSM", fobUsd: 9.4, laborPkr: 420, stitch: "4-needle overlock · 12 SPI" },
      { label: "160 GSM Birdseye Mesh", gsm: "160 GSM", fobUsd: 10.1, laborPkr: 450, stitch: "4-needle overlock · 12 SPI" },
      { label: "180 GSM Recycled Polyester", gsm: "180 GSM", fobUsd: 11.2, laborPkr: 480, stitch: "4-needle overlock · 12 SPI" },
    ],
  },
  {
    id: "hoodie",
    name: "Pullover Hoodie",
    shortName: "Pullover hoodie",
    materials: [
      { label: "280 GSM Cotton Fleece", gsm: "280 GSM", fobUsd: 11.5, laborPkr: 680, stitch: "5-thread overlock · coverstitch hems" },
      { label: "350 GSM Cotton Fleece", gsm: "350 GSM", fobUsd: 13.3, laborPkr: 740, stitch: "5-thread overlock · coverstitch hems" },
      { label: "400 GSM French Terry", gsm: "400 GSM", fobUsd: 14.1, laborPkr: 780, stitch: "5-thread overlock · coverstitch hems" },
    ],
  },
  {
    id: "compression",
    name: "Compression Top",
    shortName: "Compression top",
    materials: [
      { label: "240 GSM Nylon-Spandex", gsm: "240 GSM", fobUsd: 7.2, laborPkr: 520, stitch: "Flatlock seams · 14 SPI" },
      { label: "280 GSM Squat-proof Nylon-Spandex", gsm: "280 GSM", fobUsd: 8.1, laborPkr: 560, stitch: "Flatlock seams · 14 SPI" },
      { label: "220 GSM Recycled Poly-Spandex", gsm: "220 GSM", fobUsd: 7.8, laborPkr: 540, stitch: "Flatlock seams · 14 SPI" },
    ],
  },
  {
    id: "track",
    name: "Track Jacket",
    shortName: "Track jacket",
    materials: [
      { label: "220 GSM Polyester Tricot", gsm: "220 GSM", fobUsd: 12.4, laborPkr: 720, stitch: "4-needle overlock · coverstitched seams" },
      { label: "260 GSM Interlock Knit", gsm: "260 GSM", fobUsd: 13.8, laborPkr: 780, stitch: "4-needle overlock · coverstitched seams" },
      { label: "280 GSM Recycled Poly", gsm: "280 GSM", fobUsd: 14.6, laborPkr: 820, stitch: "4-needle overlock · coverstitched seams" },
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
const logoPlacements = ["Left Chest", "Center Chest", "Sleeve", "Back"] as const;
const sleeveStyles: SleeveStyle[] = ["Short Sleeve", "Raglan Sleeve", "Long Sleeve", "Sleeveless"];
const panelStyles: PanelStyle[] = ["Side Mesh Panels", "Shoulder Yoke", "Chest Color-Block"];
const stripeStyles: StripeStyle[] = ["Shoulder Piping", "Center Racing Stripe", "Chest Band", "Double Cuff Stripes"];
const sizeBreakdown = { S: 2, M: 4, L: 5, XL: 5, XXL: 2 };

function getColorSpec(hex: string): ColorSpec {
  const normalize = (value: string): [number, number, number] => {
    const number = Number.parseInt(value, 16);
    return [number >> 16, (number >> 8) & 255, number & 255];
  };
  const rgb = normalize(hex.slice(1));
  const closest = colorChoices
    .map((option) => {
      const candidate = normalize(option.hex.slice(1));
      const distance = (rgb[0] - candidate[0]) ** 2 + (rgb[1] - candidate[1]) ** 2 + (rgb[2] - candidate[2]) ** 2;
      return { distance, option };
    })
    .reduce((best, candidate) => candidate.distance < best.distance ? candidate : best);
  return { hex, pantone: closest.option.pantone };
}

function newSku() {
  const suffix = Math.floor(Math.random() * 9000) + 1000;
  return `KF-${new Date().toISOString().slice(2, 10).replaceAll("-", "")}-${suffix}`;
}

function ProductMockup({
  garment,
  primary,
  trim,
  sleeveColor,
  cuffColor,
  panelColor,
  stripeColor,
  sleeveStyle,
  panelStyle,
  stripeStyle,
  stripeWidth,
  addPanels,
  addStripes,
  addLogo,
  addBackPrint,
  gsm,
  brand,
  placement,
  logoDataUrl,
  logoSize,
  backName,
  backNumber,
  view,
  activeZone,
  onZoneSelect,
}: {
  garment: Garment;
  primary: string;
  trim: string;
  sleeveColor: string;
  cuffColor: string;
  panelColor: string;
  stripeColor: string;
  sleeveStyle: SleeveStyle;
  panelStyle: PanelStyle;
  stripeStyle: StripeStyle;
  stripeWidth: number;
  addPanels: boolean;
  addStripes: boolean;
  addLogo: boolean;
  addBackPrint: boolean;
  gsm: string;
  brand: string;
  placement: (typeof logoPlacements)[number];
  logoDataUrl: string | null;
  logoSize: number;
  backName: string;
  backNumber: string;
  view: GarmentView;
  activeZone: Zone;
  onZoneSelect: (zone: Zone) => void;
}) {
  const isHoodie = garment.id === "hoodie";
  const isJacket = garment.id === "track";
  const isBack = view === "Back";
  const isLong = sleeveStyle === "Long Sleeve";
  const isSleeveless = sleeveStyle === "Sleeveless";
  const sleeveEnd = isLong ? 201 : 145;
  const logoPosition = placement === "Sleeve"
    ? { x: 74, y: 118 }
    : placement === "Back" || (isBack && placement !== "Left Chest")
      ? { x: 150, y: 112 }
      : placement === "Left Chest"
        ? { x: 126, y: 137 }
        : { x: 150, y: 139 };
  const zoneProps = (zone: Zone) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-label": `Select ${zone === "Collar" ? "collar and cuffs" : zone} zone`,
    onClick: () => onZoneSelect(zone),
    onKeyDown: (event: KeyboardEvent<SVGElement>) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onZoneSelect(zone);
      }
    },
    className: `cursor-pointer focus-visible:outline-none ${activeZone === zone ? "drop-shadow-[0_0_2px_#FF6A00]" : "hover:brightness-95"}`,
  });
  const torso = "M111 62 128 55h44l17 7 19 15-8 39 8 123q-58 15-116 0l8-123-8-39z";
  const seam = "#1E293B";
  const outline = (zone: Zone) => activeZone === zone ? "#FF6A00" : seam;
  const sleevePaths = [
    `M111 64 87 73 49 108 68 130 91 113 101 ${sleeveEnd} 123 ${sleeveEnd + 5} 121 97Z`,
    `M189 64 213 73 251 108 232 130 209 113 199 ${sleeveEnd} 177 ${sleeveEnd + 5} 179 97Z`,
  ];

  return (
    <div className="mx-auto w-full max-w-[420px] border border-slate-200 bg-white p-3 sm:p-4">
      <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
        <span>Technical flat · {view} view</span>
        <span>{gsm} · SpecProof™</span>
      </div>
      <svg viewBox="0 0 300 320" role="img" aria-label={`${garment.name} ${view.toLowerCase()} technical flat sketch`} className="h-auto w-full">
        <defs>
          <pattern id={`tech-grid-${garment.id}`} width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M10 0H0V10" fill="none" stroke="#E2E8F0" strokeWidth=".45" />
          </pattern>
        </defs>
        <rect width="300" height="320" fill="#fff" />
        <rect width="300" height="320" fill={`url(#tech-grid-${garment.id})`} />
        {isHoodie && <g {...zoneProps("Collar")}><path d="M119 62 119 44q2-24 31-27 29 3 31 27v18l-12 9h-38z" fill={trim} stroke={outline("Collar")} strokeWidth="2" /><path d="M130 32q20-10 40 0l-4 30h-32z" fill="#fff" stroke={seam} strokeWidth="1.5" /></g>}
        {!isSleeveless && (
          <g {...zoneProps("Sleeves")}>
            {sleevePaths.map((path, index) => <path key={index} d={path} fill={sleeveColor} stroke={outline("Sleeves")} strokeWidth={activeZone === "Sleeves" ? "3" : "2"} />)}
            <path d={`M49 ${sleeveEnd - 8}q10 5 19 0l3 13q-11 5-22 0zm160 0q10 5 19 0l-3 13q-11 5-22 0z`} fill={cuffColor} stroke={outline("Collar")} strokeWidth="1.5" {...zoneProps("Collar")} />
            <path d={`M54 ${sleeveEnd - 3}q7 3 13 0m148 0q7 3 13 0`} fill="none" stroke={seam} strokeWidth="1" strokeDasharray="2 2" pointerEvents="none" />
          </g>
        )}
        {!isSleeveless && sleeveStyle === "Raglan Sleeve" && <path d="M76 84 112 104m112-20-36 20" fill="none" stroke={seam} strokeWidth="1.5" />}
        <path d={torso} fill={primary} stroke={outline("Body")} strokeWidth={activeZone === "Body" ? "3" : "2"} {...zoneProps("Body")} />
        {isJacket && <g {...zoneProps("Collar")}><path d="M126 57 150 84 174 57l-14-7h-20z" fill={trim} stroke={outline("Collar")} strokeWidth="2" /></g>}
        {!isHoodie && !isJacket && <g {...zoneProps("Collar")}><path d="M131 58q19 15 38 0l-5 13q-14 8-28 0z" fill={trim} stroke={outline("Collar")} strokeWidth="1.5" /></g>}
        {addPanels && panelStyle === "Side Mesh Panels" && <g {...zoneProps("Panels")}><path d="m105 112 13 5-7 99-13 3zM195 112l-13 5 7 99 13 3z" fill={panelColor} stroke={outline("Panels")} strokeWidth="1.5" /><path d="m103 125 9 2m-10 12 9 2m-10 12 9 2m-10 12 9 2m102-42-9 2m10 12-9 2m10 12-9 2m10 12-9 2" fill="none" stroke={seam} strokeWidth="1" strokeDasharray="2 2" /></g>}
        {addPanels && panelStyle === "Shoulder Yoke" && <path d="m112 68 38 29 38-29-16-9h-44z" fill={panelColor} stroke={outline("Panels")} strokeWidth="1.5" {...zoneProps("Panels")} />}
        {addPanels && panelStyle === "Chest Color-Block" && <path d="M112 116q38 8 76 0v40q-38 8-76 0z" fill={panelColor} stroke={outline("Panels")} strokeWidth="1.5" {...zoneProps("Panels")} />}
        {addStripes && stripeStyle === "Shoulder Piping" && <path d="M81 82 110 102m109-20-29 20" fill="none" stroke={stripeColor} strokeWidth={stripeWidth} strokeLinecap="square" {...zoneProps("Stripes")} />}
        {addStripes && stripeStyle === "Center Racing Stripe" && <g {...zoneProps("Stripes")}><path d="M143 95v145m14-145v145" fill="none" stroke={stripeColor} strokeWidth={stripeWidth} /></g>}
        {addStripes && stripeStyle === "Chest Band" && <path d={`M112 ${139 - stripeWidth / 2}q38 8 76 0v${stripeWidth}q-38 8-76 0z`} fill={stripeColor} stroke={outline("Stripes")} strokeWidth="1" {...zoneProps("Stripes")} />}
        {addStripes && stripeStyle === "Double Cuff Stripes" && <g {...zoneProps("Stripes")}><path d={`M48 ${sleeveEnd - 15}q10 5 20 0m164 0q10 5 20 0M49 ${sleeveEnd - 5}q10 5 20 0m162 0q10 5 20 0`} fill="none" stroke={stripeColor} strokeWidth={stripeWidth} /></g>}
        <g pointerEvents="none" fill="none" stroke={seam} strokeWidth="1">
          <path d="M111 64 92 103m97-39 19 39M100 222q50 12 100 0" strokeDasharray="3 3" />
          <path d="M112 70 98 105m90-35 14 35" strokeDasharray="1 3" />
          <path d="M115 225q35 9 70 0" strokeDasharray="1.5 2" />
        </g>
        {isHoodie && <g pointerEvents="none"><path d="M135 63v31m30-31v31" fill="none" stroke={seam} strokeWidth="1.5" strokeDasharray="3 2" /><path d="M125 213q25-10 50 0l-4 19q-21-5-42 0z" fill="none" stroke={seam} strokeWidth="1.5" /></g>}
        {isJacket && <g pointerEvents="none"><path d={isBack ? "M150 84v150" : "M150 84v150"} fill="none" stroke={seam} strokeWidth="1.5" strokeDasharray="4 2" /><path d="M154 100v128" stroke={trim} strokeWidth="2" /><circle cx="156" cy="120" r="1.5" fill={seam} /><circle cx="156" cy="147" r="1.5" fill={seam} /><circle cx="156" cy="174" r="1.5" fill={seam} /></g>}
        {garment.id === "compression" && <path d="M117 112q-5 52 0 104m66-104q5 52 0 104M128 224q22 7 44 0" fill="none" stroke={seam} strokeWidth="1" strokeDasharray="2 3" pointerEvents="none" />}
        {garment.id === "football" && <path d="M125 69q25 15 50 0M120 111v92m60-92v92" fill="none" stroke={seam} strokeWidth="1" strokeDasharray="2 3" pointerEvents="none" />}
        {isBack && addBackPrint && <g {...zoneProps("Back Print")} textAnchor="middle" fill={primary.toLowerCase() === "#f5f5f4" ? "#1E293B" : "#fff"} stroke={seam}>
          <text x="150" y="121" fontFamily="Arial, sans-serif" fontSize="11" fontWeight="800" letterSpacing="1.5">{backName.slice(0, 16).toUpperCase()}</text>
          <text x="150" y="194" fontFamily="Arial Black, Arial, sans-serif" fontSize="58" fontWeight="900" strokeWidth="1">{backNumber.slice(0, 3)}</text>
        </g>}
        {addLogo && (logoDataUrl || brand.trim()) && <g {...zoneProps("Logo")}>
          {logoDataUrl
            ? <image href={logoDataUrl} x={logoPosition.x - logoSize / 2} y={logoPosition.y - logoSize / 2} width={logoSize} height={logoSize} preserveAspectRatio="xMidYMid meet" />
            : <text x={logoPosition.x} y={logoPosition.y + 3} textAnchor="middle" fill={primary.toLowerCase() === "#f5f5f4" ? seam : "#fff"} fontSize="8" fontWeight="800" letterSpacing=".7">{brand.trim().slice(0, 16).toUpperCase()}</text>}
        </g>}
        <text x="150" y="292" textAnchor="middle" fill={seam} fontFamily="Arial, sans-serif" fontSize="9" fontWeight="700" letterSpacing="2">{garment.shortName.toUpperCase()} · {view.toUpperCase()} VIEW</text>
      </svg>
      <p className="text-center text-[11px] font-medium text-slate-500">Tap a garment zone to edit its specification</p>
    </div>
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
      <legend className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-200">{label}</legend>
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
        <label className="relative grid size-8 cursor-pointer place-items-center overflow-hidden rounded-full border border-slate-300 bg-white text-[9px] font-bold text-slate-600 shadow-sm" title="Choose custom color">
          +
          <input aria-label={`${label} custom color`} type="color" value={value} onChange={(event) => onChange(event.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
        </label>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Approx. Pantone {colorSpec.pantone}</p>
    </fieldset>
  );
}

function formatSheetText(sheet: MakerSheetSpec) {
  return [
    `SIALKOT MAKER SHEET · ${sheet.sku}`,
    `Product: ${sheet.product} · flat-sketch views: ${sheet.viewSpecs.join(" and ")}`,
    `Brand: ${sheet.brand || "Unbranded sample"} · logo: ${sheet.addLogo ? `${sheet.logoPlacement}${sheet.logoDataUrl ? ` · uploaded artwork · ${sheet.logoSize}px` : " · brand text"}` : "not requested"}`,
    `Back name and number: ${sheet.addBackPrint ? `${sheet.backName || "—"} / ${sheet.backNumber || "—"}` : "not requested"}`,
    `Material: ${sheet.material} · Fabric GSM: ${sheet.gsm}`,
    `Sleeve customization: ${sheet.customizeSleeves ? `${sheet.sleeveStyle} · sleeve ${sheet.sleeveColor.hex}` : "off"} · cuff ${sheet.cuffColor.hex}`,
    `Cut-and-sew panels: ${sheet.addPanels ? `${sheet.panelStyle} · ${sheet.panelColor.hex}` : "off"}`,
    `Stripes / piping: ${sheet.addStripes ? `${sheet.stripeStyle} · ${sheet.stripeColor.hex} · ${sheet.stripeWidth === 3 ? "Thin Piping" : "Bold Stripe"}` : "off"}`,
    `Flat-sketch specifications supplied for ${sheet.viewSpecs.join(" and ")}; current preview: ${sheet.view} view`,
    `Stitching: ${sheet.stitching}`,
    `Colors: Body ${sheet.primary.hex} / approx. Pantone ${sheet.primary.pantone}; Collar/cuff ${sheet.trim.hex} / approx. Pantone ${sheet.trim.pantone}`,
    `Sizes (S / M / L / XL / XXL): ${Object.values(sheet.sizeBreakdown).join(" / ")}`,
    `Estimated FOB: $${sheet.fobUsd.toFixed(2)} per pc · Karigar labor: PKR ${sheet.laborPkr.toLocaleString()} per pc`,
    "Estimate only; final pricing and production specs require factory confirmation.",
  ].join("\n");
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
    const summary = `Sample request ${sheet.sku}: ${sheet.product}, ${sheet.material}, ${sheet.gsm}. Body ${sheet.primary.pantone}; sleeves ${sheet.customizeSleeves ? sheet.sleeveStyle : "standard"}; panels ${sheet.addPanels ? sheet.panelStyle : "off"}; stripes ${sheet.addStripes ? sheet.stripeStyle : "off"}. Front and back views. Back print ${sheet.addBackPrint ? `${sheet.backName || "—"} / ${sheet.backNumber || "—"}` : "off"}. Est. FOB $${sheet.fobUsd.toFixed(2)}/pc. Specs are indicative; please confirm final quote.`;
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
      <div id="maker-sheet-print" className="rounded-xl border border-slate-200 p-5 dark:border-slate-700">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-700">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF6A00]">Sialkot · SpecProof™ sample card</p>
            <h3 className="mt-1 text-xl font-extrabold">{sheet.product}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{sheet.sku} · {sheet.brand || "Unbranded sample"} · logo: {sheet.addLogo ? `${sheet.logoPlacement}${sheet.logoDataUrl ? ` · uploaded artwork (${sheet.logoSize}px)` : ""}` : "not requested"}</p>
          </div>
          <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">Factory estimate</Badge>
        </div>
        <div className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-4 text-sm dark:bg-slate-800 sm:grid-cols-2">
          <div><p className="text-xs font-semibold uppercase text-muted-foreground">Construction details</p><p className="mt-1 font-semibold">{sheet.customizeSleeves ? `${sheet.sleeveStyle} sleeves` : "Standard sleeves"} · {sheet.addPanels ? sheet.panelStyle : "No panels"} · {sheet.addStripes ? `${sheet.stripeStyle} (${sheet.stripeWidth === 3 ? "Thin Piping" : "Bold Stripe"})` : "No stripes"}</p><p className="mt-1 text-xs text-muted-foreground">Sleeve {sheet.customizeSleeves ? sheet.sleeveColor.hex : "default"} · collar/cuff {sheet.cuffColor.hex} · panel {sheet.addPanels ? sheet.panelColor.hex : "off"} · stripe {sheet.addStripes ? sheet.stripeColor.hex : "off"}</p></div>
          <div><p className="text-xs font-semibold uppercase text-muted-foreground">Flat-sketch views</p><p className="mt-1 font-semibold">{sheet.viewSpecs.join(" & ")} · preview: {sheet.view}</p><p className="mt-1 text-xs text-muted-foreground">Back print: {sheet.addBackPrint ? `${sheet.backName || "No name"} · ${sheet.backNumber || "No number"}` : "not requested"} · logo: {sheet.addLogo ? sheet.logoPlacement : "not requested"}</p>{sheet.addLogo && sheet.logoDataUrl && <img src={sheet.logoDataUrl} alt="Uploaded logo artwork" className="mt-2 h-12 max-w-28 object-contain" />}</div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-3 text-sm">
            <div><p className="text-xs font-semibold uppercase text-muted-foreground">Material & GSM</p><p className="font-semibold">{sheet.material} · {sheet.gsm}</p></div>
            <div><p className="text-xs font-semibold uppercase text-muted-foreground">Stitching spec</p><p className="font-semibold">{sheet.stitching}</p></div>
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground">Color references · closest Pantone</p>
              <div className="mt-1 flex flex-wrap gap-2">
                {[["Body", sheet.primary], ["Collar / cuff", sheet.trim]].map(([label, color]) => {
                  const colorSpec = color as ColorSpec;
                  return <span key={label as string} className="inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-xs"><i className="size-3 rounded-full border" style={{ backgroundColor: colorSpec.hex }} />{label as string}: {colorSpec.pantone}</span>;
                })}
              </div>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">Size breakdown · sample run</p>
            <div className="mt-2 grid grid-cols-5 overflow-hidden rounded-lg border text-center text-xs">
              {Object.entries(sheet.sizeBreakdown).map(([size, quantity]) => <div key={size} className="border-r last:border-0"><p className="bg-slate-100 px-1 py-2 font-bold dark:bg-slate-800">{size}</p><p className="px-1 py-2 tabular-nums">{quantity}</p></div>)}
            </div>
          </div>
        </div>
        <div className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-4 dark:bg-slate-800 sm:grid-cols-2">
          <div><p className="text-xs font-semibold uppercase text-muted-foreground">Estimated FOB · per piece</p><p className="mt-1 text-xl font-extrabold text-[#FF6A00]">${sheet.fobUsd.toFixed(2)} USD</p></div>
          <div><p className="text-xs font-semibold uppercase text-muted-foreground">Karigar labor · per piece</p><p className="mt-1 text-xl font-extrabold">PKR {sheet.laborPkr.toLocaleString()}</p></div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Indicative sample estimate only. Confirm final material, Pantone match, stitching, and FOB price with the factory before production.</p>
      </div>
      <style>{`@media print { body * { visibility: hidden !important; } #maker-sheet-print, #maker-sheet-print * { visibility: visible !important; } #maker-sheet-print { position: absolute; inset: 0 auto auto 0; width: 100%; border: 0 !important; } }`}</style>
      <div className="mt-4 flex flex-wrap gap-2 print:hidden">
        <Button className="bg-[#FF6A00] text-white hover:bg-orange-500" onClick={sendToMakerFloor}><ArrowRight className="mr-2 size-4" />Send to Door C (Karigar Floor)</Button>
        <Button variant="outline" onClick={() => void copySummary()}>Copy WhatsApp Buyer Summary</Button>
        <Button variant="outline" onClick={download}><Download className="mr-2 size-4" />Download spec</Button>
        <Button variant="outline" onClick={() => window.print()}><Printer className="mr-2 size-4" />Print card</Button>
      </div>
    </section>
  );
}

export function ProductCustomizer({ submitLabel = "Generate Maker Sheet & Buyer Quote" }: { submitLabel?: string }) {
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
  const [backName, setBackName] = useState("");
  const [backNumber, setBackNumber] = useState("");
  const [view, setView] = useState<GarmentView>("Front");
  const [activeZone, setActiveZone] = useState<Zone>("Body");
  const [sheet, setSheet] = useState<MakerSheetSpec | null>(null);

  const updateZone = (zone: Zone) => {
    setActiveZone(zone);
    const editor = document.getElementById(`editor-${zone === "Back Print" ? "backprint" : zone.toLowerCase()}`);
    if (editor && typeof editor.scrollIntoView === "function") {
      editor.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };
  const editorClass = (zone: Zone) => `rounded-xl border p-3 transition ${activeZone === zone ? "border-[#FF6A00] bg-orange-50/70 ring-2 ring-[#FF6A00]/20 dark:bg-orange-950/20" : "border-slate-200 dark:border-slate-700"}`;
  const renderChoices = <T extends string,>(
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
          onClick={() => { onSelect(option); updateZone(zone); setSheet(null); }}
        >{option}</Button>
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
      viewSpecs: ["Front", "Back"],
      sizeBreakdown,
      fobUsd: material.fobUsd,
      laborPkr: material.laborPkr,
    });
    toast.success("Maker sheet and buyer quote generated");
  };

  return (
    <section className="mt-6" aria-labelledby="product-customizer-title">
      <div className="mb-4">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF6A00]">CorelDRAW tech-pack studio</p>
        <h2 id="product-customizer-title" className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">CorelDRAW Tech-Pack Vector Customizer</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Build a clean front-and-back flat sketch, then share the complete construction and color specifications.</p>
      </div>
      <div className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)] lg:p-6">
        <div className="grid content-start gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold sm:col-span-2">
            Base garment template
            <Select value={garmentId} onValueChange={(value) => { setGarmentId(value); setMaterialIndex(0); setSheet(null); }}>
              <SelectTrigger className="mt-2 h-11" aria-label="Base garment template"><SelectValue /></SelectTrigger>
              <SelectContent>{garments.map((item) => <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>)}</SelectContent>
            </Select>
          </label>
          <fieldset id="editor-body" className={editorClass("Body")} onFocus={() => setActiveZone("Body")}>
            <legend className="px-1 text-sm font-semibold">Body color</legend>
            <ColorControl label="Primary body color" value={primary} onChange={(value) => { setPrimary(value); setActiveZone("Body"); setSheet(null); }} />
          </fieldset>
          <fieldset id="editor-collar" className={editorClass("Collar")} onFocus={() => setActiveZone("Collar")}>
            <legend className="px-1 text-sm font-semibold">Collar / cuff color</legend>
            <ColorControl label="Collar and cuff color" value={cuffColor} onChange={(value) => { setTrim(value); setCuffColor(value); setActiveZone("Collar"); setSheet(null); }} />
          </fieldset>
          <div className="space-y-3 sm:col-span-2">
            <fieldset id="editor-sleeves" className={`${editorClass("Sleeves")} space-y-3`}>
              <legend className="px-1 text-sm font-semibold">Sleeve options</legend>
              <label className="flex items-center justify-between gap-3 text-sm font-semibold">Customize Sleeves<Switch checked={customizeSleeves} onCheckedChange={(checked) => { setCustomizeSleeves(checked); setSheet(null); }} aria-label="Customize Sleeves" /></label>
              {customizeSleeves && <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-slate-700">
                <p className="text-sm font-semibold">Sleeve style</p>{renderChoices(sleeveStyles, sleeveStyle, setSleeveStyle, "Sleeves")}
                <ColorControl label="Sleeve color" value={sleeveColor} onChange={(value) => { setSleeveColor(value); setActiveZone("Sleeves"); setSheet(null); }} />
              </div>}
            </fieldset>
            <fieldset id="editor-panels" className={`${editorClass("Panels")} space-y-3`}>
              <legend className="px-1 text-sm font-semibold">Cut-and-sew options</legend>
              <label className="flex items-center justify-between gap-3 text-sm font-semibold">Add Cut-and-Sew Panels<Switch checked={addPanels} onCheckedChange={(checked) => { setAddPanels(checked); setSheet(null); }} aria-label="Add Cut-and-Sew Panels" /></label>
              {addPanels && <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-slate-700">
                <p className="text-sm font-semibold">Panel layout</p>{renderChoices(panelStyles, panelStyle, setPanelStyle, "Panels")}
                <ColorControl label="Panel color" value={panelColor} onChange={(value) => { setPanelColor(value); setActiveZone("Panels"); setSheet(null); }} />
              </div>}
            </fieldset>
            <fieldset id="editor-stripes" className={`${editorClass("Stripes")} space-y-3`}>
              <legend className="px-1 text-sm font-semibold">Stripe / piping options</legend>
              <label className="flex items-center justify-between gap-3 text-sm font-semibold">Add Stripes / Piping<Switch checked={addStripes} onCheckedChange={(checked) => { setAddStripes(checked); setSheet(null); }} aria-label="Add Stripes / Piping" /></label>
              {addStripes && <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-slate-700">
                <p className="text-sm font-semibold">Stripe style</p>{renderChoices(stripeStyles, stripeStyle, setStripeStyle, "Stripes")}
                <ColorControl label="Stripe color" value={stripeColor} onChange={(value) => { setStripeColor(value); setActiveZone("Stripes"); setSheet(null); }} />
                <div className="flex flex-wrap gap-2" role="group" aria-label="Stripe width">
                  {[["Thin Piping", 3], ["Bold Stripe", 8]].map(([label, width]) => <Button key={label} type="button" size="sm" variant={stripeWidth === width ? "default" : "outline"} aria-pressed={stripeWidth === width} onClick={() => { setStripeWidth(width); setActiveZone("Stripes"); setSheet(null); }}>{label}</Button>)}
                </div>
              </div>}
            </fieldset>
            <div id="editor-logo" className={`${editorClass("Logo")} space-y-3`}>
              <label className="flex items-center justify-between gap-3 text-sm font-semibold">Add Brand Logo<Switch checked={addLogo} onCheckedChange={(checked) => { setAddLogo(checked); setSheet(null); }} aria-label="Add Brand Logo" /></label>
              {addLogo && <div className="space-y-3 border-t border-slate-200 pt-3">
                <label htmlFor="customizer-brand" className="block text-sm font-semibold">Brand name / fallback logo</label>
                <Input id="customizer-brand" className="h-11" maxLength={24} value={brand} onChange={(event) => { setBrand(event.target.value); setActiveZone("Logo"); setSheet(null); }} placeholder="Your brand" />
                <label htmlFor="customizer-logo-upload" className="block text-sm font-semibold">Upload Logo (PNG/SVG/JPG)</label>
                <input id="customizer-logo-upload" className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:font-semibold dark:file:bg-slate-800" type="file" accept="image/png,image/svg+xml,image/jpeg" onChange={(event) => { uploadLogo(event.currentTarget.files?.[0]); event.currentTarget.value = ""; }} />
                {logoDataUrl && <div className="flex items-center justify-between gap-3"><img src={logoDataUrl} alt="Uploaded logo preview" className="h-12 max-w-24 object-contain" /><Button type="button" size="sm" variant="outline" onClick={() => { setLogoDataUrl(null); setSheet(null); }}>Remove logo</Button></div>}
                <fieldset><legend className="mb-2 text-sm font-semibold">Logo placement</legend>{renderChoices(logoPlacements, placement, setPlacement, "Logo")}</fieldset>
                <label className="block text-sm font-semibold">Logo size · {logoSize}px<input aria-label="Logo size" className="mt-2 block w-full accent-[#FF6A00]" type="range" min="20" max="72" step="2" value={logoSize} onChange={(event) => { setLogoSize(Number(event.target.value)); setActiveZone("Logo"); setSheet(null); }} /></label>
              </div>}
            </div>
            <fieldset id="editor-backprint" className={`${editorClass("Back Print")} space-y-3`}>
              <legend className="px-1 text-sm font-semibold">Back print options</legend>
              <label className="flex items-center justify-between gap-3 text-sm font-semibold">Add Back Name & Number<Switch checked={addBackPrint} onCheckedChange={(checked) => { setAddBackPrint(checked); setSheet(null); }} aria-label="Add Back Name & Number" /></label>
              {addBackPrint && <div className="grid gap-3 border-t border-slate-200 pt-3 sm:grid-cols-2 dark:border-slate-700">
                <label className="text-sm font-semibold">Player / Brand Name<Input className="mt-2 h-11" maxLength={16} value={backName} onFocus={() => setActiveZone("Back Print")} onChange={(event) => { setBackName(event.target.value); setSheet(null); }} placeholder="PLAYER NAME" /></label>
                <label className="text-sm font-semibold">Number<Input className="mt-2 h-11" maxLength={3} inputMode="numeric" value={backNumber} onFocus={() => setActiveZone("Back Print")} onChange={(event) => { setBackNumber(event.target.value.replace(/\D/g, "")); setSheet(null); }} placeholder="10" /></label>
              </div>}
            </fieldset>
          </div>
          <label className="text-sm font-semibold sm:col-span-2">
            Fabric / material
            <Select value={String(materialIndex)} onValueChange={(value) => { setMaterialIndex(Number(value)); setSheet(null); }}>
              <SelectTrigger className="mt-2 h-11" aria-label="Fabric GSM or material"><SelectValue /></SelectTrigger>
              <SelectContent>{garment.materials.map((option, index) => <SelectItem key={option.label} value={String(index)}>{option.label}</SelectItem>)}</SelectContent>
            </Select>
          </label>
        </div>
        <div className="lg:sticky lg:top-4 lg:self-start">
          <div className="mb-3 flex justify-center gap-2" role="group" aria-label="Garment view">
            {(["Front", "Back"] as const).map((side) => <Button key={side} type="button" size="sm" variant={view === side ? "default" : "outline"} aria-pressed={view === side} onClick={() => { setView(side); setSheet(null); }}>{side} View</Button>)}
          </div>
          <ProductMockup garment={garment} primary={primary} trim={trim} sleeveColor={sleeveColor} cuffColor={cuffColor} panelColor={panelColor} stripeColor={stripeColor} sleeveStyle={sleeveStyle} panelStyle={panelStyle} stripeStyle={stripeStyle} stripeWidth={stripeWidth} addPanels={addPanels} addStripes={addStripes} addLogo={addLogo} addBackPrint={addBackPrint} gsm={material.gsm} brand={brand} placement={placement} logoDataUrl={logoDataUrl} logoSize={logoSize} backName={backName} backNumber={backNumber} view={view} activeZone={activeZone} onZoneSelect={updateZone} />
        </div>
      </div>
      <div className="mt-4">
        <Button className="h-12 w-full bg-[#FF6A00] text-base font-bold text-white hover:bg-orange-500 sm:w-auto" onClick={generate}>{submitLabel}</Button>
      </div>
      {sheet && <MakerSheetCard sheet={sheet} />}
    </section>
  );
}

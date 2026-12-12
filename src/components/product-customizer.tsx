import { useState, type KeyboardEvent } from "react";
import { ArrowRight, Download, Printer } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
  sleeveStyle: SleeveStyle;
  sleeveColor: ColorSpec;
  cuffColor: ColorSpec;
  panelStyle: PanelStyle;
  panelColor: ColorSpec;
  stripeStyle: StripeStyle;
  stripeColor: ColorSpec;
  stripeWidth: number;
  backName: string;
  backNumber: string;
  view: GarmentView;
  sizeBreakdown: Record<string, number>;
  fobUsd: number;
  laborPkr: number;
};

type SleeveStyle = "Short" | "Raglan" | "Long" | "Sleeveless";
type PanelStyle = "None" | "Side Mesh" | "Shoulder Yoke" | "Chest Block";
type StripeStyle = "None" | "Shoulder Piping" | "Center Racing" | "Chest Band" | "Double Cuff";
type GarmentView = "Front" | "Back";
type Zone = "Body" | "Sleeves" | "Panels" | "Stripes" | "Collar" | "Logo";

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
    name: "Heavyweight Hoodie",
    shortName: "Hoodie",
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
    id: "leather",
    name: "Leather Jacket",
    shortName: "Leather jacket",
    materials: [
      { label: "1.2 mm Full-Grain Cowhide", gsm: "N/A · 1.2 mm", fobUsd: 68, laborPkr: 4200, stitch: "Lockstitch · bonded nylon thread" },
      { label: "1.4 mm Cowhide", gsm: "N/A · 1.4 mm", fobUsd: 74, laborPkr: 4600, stitch: "Lockstitch · bonded nylon thread" },
      { label: "1.0 mm Soft Cowhide", gsm: "N/A · 1.0 mm", fobUsd: 62, laborPkr: 3900, stitch: "Lockstitch · bonded nylon thread" },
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
const logoPlacements = ["Left Chest", "Center Chest", "Back Neck"] as const;
const sleeveStyles: SleeveStyle[] = ["Short", "Raglan", "Long", "Sleeveless"];
const panelStyles: PanelStyle[] = ["None", "Side Mesh", "Shoulder Yoke", "Chest Block"];
const stripeStyles: StripeStyle[] = ["None", "Shoulder Piping", "Center Racing", "Chest Band", "Double Cuff"];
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
  accent,
  sleeveColor,
  cuffColor,
  panelColor,
  stripeColor,
  sleeveStyle,
  panelStyle,
  stripeStyle,
  stripeWidth,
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
  accent: string;
  sleeveColor: string;
  cuffColor: string;
  panelColor: string;
  stripeColor: string;
  sleeveStyle: SleeveStyle;
  panelStyle: PanelStyle;
  stripeStyle: StripeStyle;
  stripeWidth: number;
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
  const isJacket = garment.id === "leather";
  const isBack = view === "Back";
  const jacket = isJacket;
  const longSleeves = sleeveStyle === "Long";
  const sleeveY = longSleeves ? 187 : 141;
  const leftSleeve = sleeveStyle === "Sleeveless"
    ? "M107 67 83 77 57 113 73 135 94 118 105 102Z"
    : `M107 66 81 77 45 112 67 137 92 116 100 ${sleeveY} 121 ${sleeveY + 5} 119 95Z`;
  const rightSleeve = sleeveStyle === "Sleeveless"
    ? "M193 67 217 77 243 113 227 135 206 118 195 102Z"
    : `M193 66 219 77 255 112 233 137 208 116 200 ${sleeveY} 179 ${sleeveY + 5} 181 95Z`;
  const logoPosition = isBack
    ? { x: 150, y: 103, anchor: "middle" as const }
    : placement === "Left Chest"
      ? { x: 117, y: 144, anchor: "middle" as const }
      : placement === "Back Neck"
        ? { x: 150, y: 103, anchor: "middle" as const }
        : { x: 150, y: 145, anchor: "middle" as const };
  const zoneProps = (zone: Zone) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-label": `Select ${zone} zone`,
    onClick: () => onZoneSelect(zone),
    onKeyDown: (event: KeyboardEvent<SVGElement>) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onZoneSelect(zone);
      }
    },
    className: `cursor-pointer transition-[filter,stroke] focus-visible:outline-none ${activeZone === zone ? "drop-shadow-[0_0_4px_rgba(255,106,0,0.9)]" : "hover:brightness-110"}`,
  });
  const torso = "M107 63 126 55h48l19 8 19 14-7 34 8 132q-63 18-126 0l8-132-7-34z";
  const panelHighlight = panelColor;

  return (
    <div className="relative mx-auto w-full max-w-[380px] rounded-2xl bg-slate-100 p-3 dark:bg-slate-800 sm:p-4">
      <Badge className="absolute right-3 top-3 z-10 border border-emerald-200 bg-white/95 text-emerald-800 shadow-sm hover:bg-white dark:bg-slate-950 dark:text-emerald-300">
        SpecProof™ · {gsm}
      </Badge>
      <svg viewBox="0 0 300 320" role="img" aria-label={`${garment.name} ${view.toLowerCase()} view garment mockup`} className="h-auto w-full drop-shadow-xl">
        <defs>
          <linearGradient id={`fabric-${garment.id}`} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity=".28" />
            <stop offset=".48" stopColor="#000000" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity=".24" />
          </linearGradient>
          <linearGradient id={`sleeve-shade-${garment.id}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#000000" stopOpacity=".18" />
            <stop offset=".5" stopColor="#ffffff" stopOpacity=".08" />
            <stop offset="1" stopColor="#000000" stopOpacity=".22" />
          </linearGradient>
          <pattern id={`fabric-grain-${garment.id}`} width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M0 5 5 0" stroke="#fff" strokeOpacity=".12" strokeWidth=".6" />
          </pattern>
        </defs>
        <ellipse cx="150" cy="271" rx="76" ry="8" fill="#0f172a" opacity=".12" />
        {isHoodie && <path d="M119 57q1-34 31-37 29 2 31 37l-8 22h-46z" fill={trim} stroke="#14213d" strokeOpacity=".6" strokeWidth="2" {...zoneProps("Collar")} />}
        {isJacket && !isBack && <path d="m117 55 33 33 33-33-15-9h-36z" fill={trim} stroke="#14213d" strokeOpacity=".5" strokeWidth="2" {...zoneProps("Collar")} />}
        {sleeveStyle !== "Sleeveless" && (
          <g {...zoneProps("Sleeves")}>
            <path d={leftSleeve} fill={sleeveColor} stroke={activeZone === "Sleeves" ? "#FF6A00" : "#182238"} strokeOpacity=".8" strokeWidth={activeZone === "Sleeves" ? "4" : "2.5"} />
            <path d={rightSleeve} fill={sleeveColor} stroke={activeZone === "Sleeves" ? "#FF6A00" : "#182238"} strokeOpacity=".8" strokeWidth={activeZone === "Sleeves" ? "4" : "2.5"} />
            <path d={`M45 ${longSleeves ? "176" : "131"}q12 6 24 0m162 0q12 6 24 0`} fill="none" stroke={cuffColor} strokeWidth={longSleeves ? "8" : "5"} />
            <path d={`M48 ${longSleeves ? "178" : "132"}q10 4 18 0m166 0q10 4 18 0`} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1" strokeDasharray="2 2" />
            {sleeveStyle === "Raglan" && <path d="M83 79 113 105m104-26-30 26" fill="none" stroke={trim} strokeWidth="2" />}
            <path d={leftSleeve} fill={`url(#sleeve-shade-${garment.id})`} pointerEvents="none" />
            <path d={rightSleeve} fill={`url(#sleeve-shade-${garment.id})`} pointerEvents="none" />
          </g>
        )}
        <path d={torso} fill={primary} stroke={activeZone === "Body" ? "#FF6A00" : "#14213d"} strokeOpacity=".8" strokeWidth={activeZone === "Body" ? "4" : "2.7"} {...zoneProps("Body")} />
        <path d={torso} fill={`url(#fabric-${garment.id})`} pointerEvents="none" />
        <path d={torso} fill={`url(#fabric-grain-${garment.id})`} pointerEvents="none" opacity={isJacket ? ".38" : ".22"} />
        {panelStyle === "Side Mesh" && <g {...zoneProps("Panels")}><path d="m101 111 15 8-7 101-16 5zM199 111l-15 8 7 101 16 5z" fill={panelHighlight} stroke={activeZone === "Panels" ? "#FF6A00" : "#182238"} strokeWidth={activeZone === "Panels" ? "3" : "1"} opacity=".92" /><path d="m101 122 9 2m-10 12 9 2m-10 12 9 2m-10 12 9 2m-10 12 9 2m-10 12 9 2m108-70-9 2m10 12-9 2m10 12-9 2m10 12-9 2m10 12-9 2m10 12-9 2" stroke="#fff" strokeOpacity=".5" strokeWidth="1" /></g>}
        {panelStyle === "Shoulder Yoke" && <path d="m110 67 40 28 40-28-15-9h-50z" fill={panelHighlight} stroke={activeZone === "Panels" ? "#FF6A00" : "#182238"} strokeWidth={activeZone === "Panels" ? "3" : "1"} opacity=".94" {...zoneProps("Panels")} />}
        {panelStyle === "Chest Block" && <path d="M111 116q39 9 78 0v42q-39 9-78 0z" fill={panelHighlight} stroke={activeZone === "Panels" ? "#FF6A00" : "#182238"} strokeWidth={activeZone === "Panels" ? "3" : "1"} opacity=".94" {...zoneProps("Panels")} />}
        {stripeStyle === "Shoulder Piping" && <path d="M83 79 112 101m105-22-29 22" fill="none" stroke={activeZone === "Stripes" ? "#FF6A00" : stripeColor} strokeWidth={stripeWidth} strokeLinecap="round" {...zoneProps("Stripes")} />}
        {stripeStyle === "Center Racing" && <g {...zoneProps("Stripes")}><path d="M143 94v148m14-148v148" fill="none" stroke={activeZone === "Stripes" ? "#FF6A00" : stripeColor} strokeWidth={stripeWidth} opacity=".9" /></g>}
        {stripeStyle === "Chest Band" && <path d={`M108 ${139 - stripeWidth / 2}q42 10 84 0v${stripeWidth}q-42 10-84 0z`} fill={activeZone === "Stripes" ? "#FF6A00" : stripeColor} {...zoneProps("Stripes")} />}
        {stripeStyle === "Double Cuff" && <g {...zoneProps("Stripes")}><path d={`M45 ${longSleeves ? "165" : "124"}q12 6 24 0m162 0q12 6 24 0M45 ${longSleeves ? "174" : "132"}q12 6 24 0m162 0q12 6 24 0`} fill="none" stroke={activeZone === "Stripes" ? "#FF6A00" : stripeColor} strokeWidth={Math.max(2, stripeWidth / 2)} /></g>}
        {jacket && !isBack && <g pointerEvents="none"><path d="M150 89v152m-51-115-5 87m107-87 5 87" fill="none" stroke={trim} strokeWidth="2" strokeDasharray="3 2" /><path d="m117 56 33 33 33-33m-49 14 16 19m33-19-16 19" fill="none" stroke={trim} strokeWidth="4" /><path d="M154 103v129" stroke={accent} strokeWidth="2" /><circle cx="156" cy="127" r="1.6" fill={trim} /><circle cx="156" cy="152" r="1.6" fill={trim} /><circle cx="156" cy="177" r="1.6" fill={trim} /></g>}
        {jacket && isBack && <g pointerEvents="none"><path d="M150 64v180m-38-164q38 25 76 0M97 121l-4 94m110-94 4 94" fill="none" stroke={trim} strokeWidth="2" strokeDasharray="3 2" /><path d="M108 218q42 14 84 0" fill="none" stroke={trim} strokeWidth="3" /></g>}
        {!jacket && !isBack && <path d="M125 58q25 22 50 0" fill="none" stroke={trim} strokeWidth="5" {...zoneProps("Collar")} />}
        {isHoodie && <g pointerEvents="none"><path d="M135 65v27m30-27v27" stroke={trim} strokeWidth="2" /><path d="M123 212q27-12 54 0l-5 27q-22-6-44 0z" fill="none" stroke={trim} strokeWidth="2" /><path d="M127 215q23-9 46 0" fill="none" stroke="#fff" strokeOpacity=".5" strokeDasharray="2 2" /></g>}
        <path d="M108 71 91 103m101-32 17 32M99 223q51 12 102 0M92 235q58 15 116 0" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.2" strokeDasharray="2 2" pointerEvents="none" />
        {garment.id === "compression" && <path d="M112 108q-6 55 0 111m76-111q6 55 0 111M126 241q24 8 48 0" fill="none" stroke={trim} strokeOpacity=".8" strokeWidth="1.5" strokeDasharray="2 2" pointerEvents="none" />}
        {garment.id === "football" && <path d="M126 69q24 16 48 0M119 111v92m62-92v92" fill="none" stroke={trim} strokeOpacity=".45" strokeWidth="1" strokeDasharray="2 3" pointerEvents="none" />}
        <g {...zoneProps("Collar")}>
          {isBack
            ? <path d="M128 62q22 20 44 0l-4 12q-18 12-36 0z" fill={trim} stroke="#26334a" strokeOpacity=".45" strokeWidth="1.5" />
            : <path d="M129 62q21 19 42 0l-6 12q-15 8-30 0z" fill={trim} stroke="#26334a" strokeOpacity=".45" strokeWidth="1.5" />}
        </g>
        {isBack ? (
          <g pointerEvents="none" textAnchor="middle" fill={trim === "#F5F5F4" ? "#171717" : "#fff"}>
            <text x="150" y="126" fontSize="12" fontWeight="800" letterSpacing="1.5">{backName.slice(0, 16).toUpperCase()}</text>
            <text x="150" y="198" fontSize="58" fontWeight="900" stroke="#14213d" strokeOpacity=".18" strokeWidth="1">{backNumber.slice(0, 3)}</text>
          </g>
        ) : null}
        <g {...zoneProps("Logo")}>
          {logoDataUrl
            ? <image href={logoDataUrl} x={logoPosition.x - logoSize / 2} y={logoPosition.y - logoSize / 2} width={logoSize} height={logoSize} preserveAspectRatio="xMidYMid meet" />
            : brand.trim() && <text x={logoPosition.x} y={logoPosition.y + 3} textAnchor={logoPosition.anchor} fill={trim === "#F5F5F4" ? "#171717" : "#ffffff"} fontSize="9" fontWeight="800" letterSpacing=".7">{brand.trim().slice(0, 16).toUpperCase()}</text>}
        </g>
        <text x="150" y="292" textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="700" letterSpacing="2">{garment.shortName.toUpperCase()} · {view.toUpperCase()} VIEW</text>
      </svg>
      <p className="text-center text-[11px] font-medium text-slate-500 dark:text-slate-400">Tap a garment zone to edit it</p>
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
    `Product: ${sheet.product}`,
    `Brand: ${sheet.brand || "Unbranded sample"} · logo placement: ${sheet.logoPlacement}`,
    `Logo artwork: ${sheet.logoDataUrl ? `uploaded image · ${sheet.logoSize}px` : "brand text"} · custom back print: ${sheet.backName || "—"} / ${sheet.backNumber || "—"}`,
    `Material: ${sheet.material} · Fabric GSM: ${sheet.gsm}`,
    `Sleeves: ${sheet.sleeveStyle} · sleeve ${sheet.sleeveColor.hex} · cuff ${sheet.cuffColor.hex}`,
    `Cut-and-sew panels: ${sheet.panelStyle} · ${sheet.panelColor.hex}`,
    `Stripes: ${sheet.stripeStyle} · ${sheet.stripeColor.hex} · ${sheet.stripeWidth}px`,
    `Mockup view: ${sheet.view}`,
    `Stitching: ${sheet.stitching}`,
    `Colors: Body ${sheet.primary.hex} / approx. Pantone ${sheet.primary.pantone}; Trim ${sheet.trim.hex} / approx. Pantone ${sheet.trim.pantone}; Accent ${sheet.accent.hex} / approx. Pantone ${sheet.accent.pantone}`,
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
    const summary = `Sample request ${sheet.sku}: ${sheet.product}, ${sheet.material}, ${sheet.gsm}. Body ${sheet.primary.pantone}, ${sheet.sleeveStyle} sleeves, ${sheet.panelStyle} panels, ${sheet.stripeStyle} stripes. Back print ${sheet.backName || "—"} / ${sheet.backNumber || "—"}. Est. FOB $${sheet.fobUsd.toFixed(2)}/pc. Specs are indicative; please confirm final quote.`;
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
            <p className="mt-1 text-sm text-muted-foreground">{sheet.sku} · {sheet.brand || "Unbranded sample"} · logo: {sheet.logoPlacement}{sheet.logoDataUrl ? ` · uploaded artwork (${sheet.logoSize}px)` : ""}</p>
          </div>
          <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">Factory estimate</Badge>
        </div>
        <div className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-4 text-sm dark:bg-slate-800 sm:grid-cols-2">
          <div><p className="text-xs font-semibold uppercase text-muted-foreground">Construction details</p><p className="mt-1 font-semibold">{sheet.sleeveStyle} sleeves · {sheet.panelStyle} panels · {sheet.stripeStyle} stripes ({sheet.stripeWidth}px)</p><p className="mt-1 text-xs text-muted-foreground">Sleeve {sheet.sleeveColor.hex} · cuff {sheet.cuffColor.hex} · panel {sheet.panelColor.hex} · stripe {sheet.stripeColor.hex}</p></div>
          <div><p className="text-xs font-semibold uppercase text-muted-foreground">Back customization · {sheet.view} view</p><p className="mt-1 font-semibold">{sheet.backName || "No back name"} · {sheet.backNumber || "No number"}</p>{sheet.logoDataUrl && <img src={sheet.logoDataUrl} alt="Uploaded logo artwork" className="mt-2 h-12 max-w-28 object-contain" />}</div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-3 text-sm">
            <div><p className="text-xs font-semibold uppercase text-muted-foreground">Material & GSM</p><p className="font-semibold">{sheet.material} · {sheet.gsm}</p></div>
            <div><p className="text-xs font-semibold uppercase text-muted-foreground">Stitching spec</p><p className="font-semibold">{sheet.stitching}</p></div>
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground">Color references · closest Pantone</p>
              <div className="mt-1 flex flex-wrap gap-2">
                {[["Body", sheet.primary], ["Trim", sheet.trim], ["Accent", sheet.accent]].map(([label, color]) => {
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

export function ProductCustomizer() {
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
  const [sleeveStyle, setSleeveStyle] = useState<SleeveStyle>("Short");
  const [panelStyle, setPanelStyle] = useState<PanelStyle>("None");
  const [stripeStyle, setStripeStyle] = useState<StripeStyle>("None");
  const [stripeWidth, setStripeWidth] = useState(6);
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
    const editor = document.getElementById(`editor-${zone.toLowerCase()}`);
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
    if (!["image/png", "image/jpeg", "image/gif", "image/webp"].includes(file.type)) {
      toast.error("Choose a PNG, JPEG, GIF, or WebP image for the logo.");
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
      trim: getColorSpec(trim),
      accent: getColorSpec(accent),
      material: material.label,
      gsm: material.gsm,
      stitching: material.stitch,
      logoPlacement: placement,
      logoDataUrl,
      logoSize,
      sleeveStyle,
      sleeveColor: getColorSpec(sleeveColor),
      cuffColor: getColorSpec(cuffColor),
      panelStyle,
      panelColor: getColorSpec(panelColor),
      stripeStyle,
      stripeColor: getColorSpec(stripeColor),
      stripeWidth,
      backName: backName.trim(),
      backNumber: backNumber.trim(),
      view,
      sizeBreakdown,
      fobUsd: material.fobUsd,
      laborPkr: material.laborPkr,
    });
    toast.success("Maker sheet and buyer quote generated");
  };

  return (
    <section className="mt-6" aria-labelledby="product-customizer-title">
      <div className="mb-4">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF6A00]">Live sample studio</p>
        <h2 id="product-customizer-title" className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">Live Product Customizer & Maker Sheet</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Build a detailed front-and-back sample, align construction specs, and share a complete maker sheet.</p>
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
            <legend className="px-1 text-sm font-semibold">Collar & trim</legend>
            <ColorControl label="Trim / collar color" value={trim} onChange={(value) => { setTrim(value); setActiveZone("Collar"); setSheet(null); }} />
          </fieldset>
          <fieldset id="editor-sleeves" className={`${editorClass("Sleeves")} sm:col-span-2`}>
            <legend className="px-1 text-sm font-semibold">Sleeves</legend>
            <div className="space-y-3">
              {renderChoices(sleeveStyles, sleeveStyle, setSleeveStyle, "Sleeves")}
              <div className="grid gap-3 sm:grid-cols-2">
                <ColorControl label="Sleeve color" value={sleeveColor} onChange={(value) => { setSleeveColor(value); setActiveZone("Sleeves"); setSheet(null); }} />
                <ColorControl label="Sleeve cuff color" value={cuffColor} onChange={(value) => { setCuffColor(value); setActiveZone("Sleeves"); setSheet(null); }} />
              </div>
            </div>
          </fieldset>
          <fieldset id="editor-panels" className={`${editorClass("Panels")} sm:col-span-2`}>
            <legend className="px-1 text-sm font-semibold">Cut-and-sew panels</legend>
            <div className="space-y-3">
              {renderChoices(panelStyles, panelStyle, setPanelStyle, "Panels")}
              <ColorControl label="Panel color" value={panelColor} onChange={(value) => { setPanelColor(value); setActiveZone("Panels"); setSheet(null); }} />
            </div>
          </fieldset>
          <fieldset id="editor-stripes" className={`${editorClass("Stripes")} sm:col-span-2`}>
            <legend className="px-1 text-sm font-semibold">Stripes</legend>
            <div className="space-y-3">
              {renderChoices(stripeStyles, stripeStyle, setStripeStyle, "Stripes")}
              <div className="grid gap-3 sm:grid-cols-2">
                <ColorControl label="Stripe color" value={stripeColor} onChange={(value) => { setStripeColor(value); setActiveZone("Stripes"); setSheet(null); }} />
                <label className="text-sm font-semibold">Stripe width · {stripeWidth}px
                  <input aria-label="Stripe width" className="mt-3 block w-full accent-[#FF6A00]" type="range" min="2" max="14" step="1" value={stripeWidth} onChange={(event) => { setStripeWidth(Number(event.target.value)); setActiveZone("Stripes"); setSheet(null); }} />
                </label>
              </div>
            </div>
          </fieldset>
          <label className="text-sm font-semibold sm:col-span-2">
            Fabric / material
            <Select value={String(materialIndex)} onValueChange={(value) => { setMaterialIndex(Number(value)); setSheet(null); }}>
              <SelectTrigger className="mt-2 h-11" aria-label="Fabric GSM or material"><SelectValue /></SelectTrigger>
              <SelectContent>{garment.materials.map((option, index) => <SelectItem key={option.label} value={String(index)}>{option.label}</SelectItem>)}</SelectContent>
            </Select>
          </label>
          <div id="editor-logo" className={`${editorClass("Logo")} sm:col-span-2`} onFocus={() => setActiveZone("Logo")}>
            <label htmlFor="customizer-brand" className="text-sm font-semibold">Brand name / fallback logo</label>
            <Input id="customizer-brand" className="mt-2 h-11" maxLength={24} value={brand} onChange={(event) => { setBrand(event.target.value); setActiveZone("Logo"); setSheet(null); }} placeholder="Your brand" />
            <label htmlFor="customizer-logo-upload" className="mt-3 block text-sm font-semibold">Upload logo artwork</label>
            <input id="customizer-logo-upload" className="mt-2 block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:font-semibold dark:file:bg-slate-800" type="file" accept="image/*" onChange={(event) => { uploadLogo(event.currentTarget.files?.[0]); event.currentTarget.value = ""; }} />
            {logoDataUrl && <div className="mt-2 flex items-center justify-between gap-3"><img src={logoDataUrl} alt="Uploaded logo preview" className="h-12 max-w-24 object-contain" /><Button type="button" size="sm" variant="outline" onClick={() => { setLogoDataUrl(null); setSheet(null); }}>Remove logo</Button></div>}
            <label className="mt-3 block text-sm font-semibold">Logo size · {logoSize}px
              <input aria-label="Logo size" className="mt-2 block w-full accent-[#FF6A00]" type="range" min="20" max="72" step="2" value={logoSize} onChange={(event) => { setLogoSize(Number(event.target.value)); setActiveZone("Logo"); setSheet(null); }} />
            </label>
            <fieldset className="mt-3">
              <legend className="mb-2 text-sm font-semibold">Logo placement</legend>
              {renderChoices(logoPlacements, placement, setPlacement, "Logo")}
            </fieldset>
          </div>
          <fieldset id="editor-backprint" className="rounded-xl border border-slate-200 p-3 dark:border-slate-700 sm:col-span-2">
            <legend className="px-1 text-sm font-semibold">Custom back name & number</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold">Back name
                <Input className="mt-2 h-11" maxLength={16} value={backName} onFocus={() => setActiveZone("Logo")} onChange={(event) => { setBackName(event.target.value); setSheet(null); }} placeholder="PLAYER NAME" />
              </label>
              <label className="text-sm font-semibold">Back number
                <Input className="mt-2 h-11" maxLength={3} inputMode="numeric" value={backNumber} onFocus={() => setActiveZone("Logo")} onChange={(event) => { setBackNumber(event.target.value.replace(/\D/g, "")); setSheet(null); }} placeholder="10" />
              </label>
            </div>
          </fieldset>
        </div>
        <div className="lg:sticky lg:top-4 lg:self-start">
          <div className="mb-3 flex justify-center gap-2" role="group" aria-label="Garment view">
            {(["Front", "Back"] as const).map((side) => <Button key={side} type="button" size="sm" variant={view === side ? "default" : "outline"} aria-pressed={view === side} onClick={() => { setView(side); setSheet(null); }}>{side} View</Button>)}
          </div>
          <ProductMockup garment={garment} primary={primary} trim={trim} accent={accent} sleeveColor={sleeveColor} cuffColor={cuffColor} panelColor={panelColor} stripeColor={stripeColor} sleeveStyle={sleeveStyle} panelStyle={panelStyle} stripeStyle={stripeStyle} stripeWidth={stripeWidth} gsm={material.gsm} brand={brand} placement={placement} logoDataUrl={logoDataUrl} logoSize={logoSize} backName={backName} backNumber={backNumber} view={view} activeZone={activeZone} onZoneSelect={updateZone} />
        </div>
      </div>
      <div className="mt-4">
        <Button className="h-12 w-full bg-[#FF6A00] text-base font-bold text-white hover:bg-orange-500 sm:w-auto" onClick={generate}>Generate Maker Sheet & Buyer Quote</Button>
      </div>
      {sheet && <MakerSheetCard sheet={sheet} />}
    </section>
  );
}

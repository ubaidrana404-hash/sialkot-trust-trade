import { useState } from "react";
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
  materials: MaterialOption[];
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
  sizeBreakdown: Record<string, number>;
  fobUsd: number;
  laborPkr: number;
};

const garments: Garment[] = [
  {
    id: "football",
    name: "Sublimated Football Kit",
    shortName: "Football kit",
    materials: [
      { label: "140 GSM Polyester Interlock", gsm: "140 GSM", fobUsd: 9.4, laborPkr: 420, stitch: "4-needle overlock · 12 SPI" },
      { label: "160 GSM Birdseye Mesh", gsm: "160 GSM", fobUsd: 10.1, laborPkr: 450, stitch: "4-needle overlock · 12 SPI" },
      { label: "180 GSM Recycled Polyester", gsm: "180 GSM", fobUsd: 11.2, laborPkr: 480, stitch: "4-needle overlock · 12 SPI" },
    ],
  },
  {
    id: "hoodie",
    name: "Heavyweight 280 GSM Hoodie",
    shortName: "Hoodie",
    materials: [
      { label: "280 GSM Cotton Fleece", gsm: "280 GSM", fobUsd: 11.5, laborPkr: 680, stitch: "5-thread overlock · coverstitch hems" },
      { label: "350 GSM Cotton Fleece", gsm: "350 GSM", fobUsd: 13.3, laborPkr: 740, stitch: "5-thread overlock · coverstitch hems" },
      { label: "400 GSM French Terry", gsm: "400 GSM", fobUsd: 14.1, laborPkr: 780, stitch: "5-thread overlock · coverstitch hems" },
    ],
  },
  {
    id: "compression",
    name: "Compression Gym Top",
    shortName: "Compression top",
    materials: [
      { label: "240 GSM Nylon-Spandex", gsm: "240 GSM", fobUsd: 7.2, laborPkr: 520, stitch: "Flatlock seams · 14 SPI" },
      { label: "280 GSM Squat-proof Nylon-Spandex", gsm: "280 GSM", fobUsd: 8.1, laborPkr: 560, stitch: "Flatlock seams · 14 SPI" },
      { label: "220 GSM Recycled Poly-Spandex", gsm: "220 GSM", fobUsd: 7.8, laborPkr: 540, stitch: "Flatlock seams · 14 SPI" },
    ],
  },
  {
    id: "leather",
    name: "Cowhide Leather Jacket",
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
const sizeBreakdown = { S: 2, M: 4, L: 5, XL: 5, XXL: 2 };

function getColorSpec(hex: string): ColorSpec {
  const normalize = (value: string) => {
    const number = Number.parseInt(value, 16);
    return [number >> 16, (number >> 8) & 255, number & 255];
  };
  const rgb = normalize(hex.slice(1));
  const closest = colorChoices.reduce((best, option) => {
    const candidate = normalize(option.hex.slice(1));
    const distance = rgb.reduce((sum, channel, index) => sum + (channel - candidate[index]) ** 2, 0);
    return distance < best.distance ? { distance, option } : best;
  }, { distance: Number.POSITIVE_INFINITY, option: colorChoices[0] });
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
  gsm,
  brand,
  placement,
}: {
  garment: Garment;
  primary: string;
  trim: string;
  accent: string;
  gsm: string;
  brand: string;
  placement: (typeof logoPlacements)[number];
}) {
  const isHoodie = garment.id === "hoodie";
  const isJacket = garment.id === "leather";
  const logoPosition = placement === "Left Chest"
    ? { x: 113, y: 145, anchor: "start" as const }
    : placement === "Back Neck"
      ? { x: 150, y: 102, anchor: "middle" as const }
      : { x: 150, y: 145, anchor: "middle" as const };

  return (
    <div className="relative mx-auto w-full max-w-[340px] rounded-2xl bg-slate-100 p-4 dark:bg-slate-800">
      <Badge className="absolute right-3 top-3 z-10 border border-emerald-200 bg-white/95 text-emerald-800 shadow-sm hover:bg-white dark:bg-slate-950 dark:text-emerald-300">
        SpecProof™ · {gsm}
      </Badge>
      <svg viewBox="0 0 300 320" role="img" aria-label={`${garment.name} mockup in selected colors`} className="h-auto w-full drop-shadow-xl">
        <defs>
          <linearGradient id="garment-shade" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity=".18" />
            <stop offset=".48" stopColor="#000000" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity=".16" />
          </linearGradient>
        </defs>
        {isJacket ? (
          <>
            <path d="M104 58 76 72 44 108l26 28 20-19-9 135q69 21 138 0l-9-135 20 19 26-28-32-36-28-14-29 17h-34z" fill={primary} stroke="#0f172a" strokeOpacity=".35" strokeWidth="3" />
            <path d="m104 58 46 36 46-36-17-12h-58z" fill={trim} />
            <path d="M150 94v155M99 117l-5 98m107-98 5 98" fill="none" stroke={accent} strokeWidth="5" />
            <path d="m115 65 35 29-19 27-21-19m75-37-35 29 19 27 21-19" fill="none" stroke={trim} strokeWidth="5" />
            <path d="M83 171h29m76 0h29" stroke={trim} strokeWidth="3" />
          </>
        ) : (
          <>
            {isHoodie && <path d="M117 51q33-27 66 0l-5 38h-56z" fill={trim} stroke="#0f172a" strokeOpacity=".35" strokeWidth="3" />}
            <path d="M108 60 77 73 42 110l27 28 22-20-10 135q69 19 138 0l-10-135 22 20 27-28-35-37-31-13-20 27h-43z" fill={primary} stroke="#0f172a" strokeOpacity=".35" strokeWidth="3" />
            <path d="M109 60 90 83l19 18 18-21m64-20 19 23-19 18-18-21" fill={trim} />
            <path d={isHoodie ? "M81 187q69 20 138 0" : "M91 141q59 26 118 0"} fill="none" stroke={accent} strokeWidth="8" />
            <path d="M78 104 54 116m168-12 24 12" stroke={trim} strokeWidth="8" />
            {isHoodie && <path d="M119 216q31-13 62 0l-5 23q-26-8-52 0z" fill="none" stroke={trim} strokeWidth="3" />}
          </>
        )}
        <path d={isJacket ? "M44 108l26 28 20-19-9 135q69 21 138 0l-9-135 20 19 26-28" : "M42 110l27 28 22-20-10 135q69 19 138 0l-10-135 22 20 27-28"} fill="url(#garment-shade)" />
        {brand.trim() && (
          <text x={logoPosition.x} y={logoPosition.y} textAnchor={logoPosition.anchor} fill={trim === "#F5F5F4" ? "#171717" : "#ffffff"} fontSize="10" fontWeight="800" letterSpacing="1.2">
            {brand.trim().slice(0, 16).toUpperCase()}
          </text>
        )}
        <text x="150" y="292" textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="700" letterSpacing="2">{garment.shortName.toUpperCase()} · FRONT VIEW</text>
      </svg>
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
    `Material: ${sheet.material} · Fabric GSM: ${sheet.gsm}`,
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
    window.location.assign(`/maker?makerSheet=${encodeURIComponent(JSON.stringify(sheet))}`);
  };

  const copySummary = async () => {
    const summary = `Sample request ${sheet.sku}: ${sheet.product}, ${sheet.material}, ${sheet.gsm}. Body ${sheet.primary.pantone}, trim ${sheet.trim.pantone}, accent ${sheet.accent.pantone}. Est. FOB $${sheet.fobUsd.toFixed(2)}/pc. Sizes S-XXL. Specs are indicative; please confirm final quote.`;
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
            <p className="mt-1 text-sm text-muted-foreground">{sheet.sku} · {sheet.brand || "Unbranded sample"} · logo: {sheet.logoPlacement}</p>
          </div>
          <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">Factory estimate</Badge>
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
  const [placement, setPlacement] = useState<(typeof logoPlacements)[number]>("Left Chest");
  const [brand, setBrand] = useState("APEX");
  const [sheet, setSheet] = useState<MakerSheetSpec | null>(null);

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
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Build a visual sample, align the specs, and share an indicative quote.</p>
      </div>
      <div className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)] lg:p-6">
        <div className="grid content-start gap-5 sm:grid-cols-2">
          <label className="text-sm font-semibold sm:col-span-2">
            Base garment template
            <Select value={garmentId} onValueChange={(value) => { setGarmentId(value); setMaterialIndex(0); setSheet(null); }}>
              <SelectTrigger className="mt-2 h-11" aria-label="Base garment template"><SelectValue /></SelectTrigger>
              <SelectContent>{garments.map((item) => <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>)}</SelectContent>
            </Select>
          </label>
          <ColorControl label="Primary body color" value={primary} onChange={(value) => { setPrimary(value); setSheet(null); }} />
          <ColorControl label="Trim / collar color" value={trim} onChange={(value) => { setTrim(value); setSheet(null); }} />
          <ColorControl label="Accent stripe color" value={accent} onChange={(value) => { setAccent(value); setSheet(null); }} />
          <label className="text-sm font-semibold">
            Fabric / material
            <Select value={String(materialIndex)} onValueChange={(value) => { setMaterialIndex(Number(value)); setSheet(null); }}>
              <SelectTrigger className="mt-2 h-11" aria-label="Fabric GSM or material"><SelectValue /></SelectTrigger>
              <SelectContent>{garment.materials.map((option, index) => <SelectItem key={option.label} value={String(index)}>{option.label}</SelectItem>)}</SelectContent>
            </Select>
          </label>
          <div className="sm:col-span-2">
            <label htmlFor="customizer-brand" className="text-sm font-semibold">Brand name on mockup</label>
            <Input id="customizer-brand" className="mt-2 h-11" maxLength={24} value={brand} onChange={(event) => { setBrand(event.target.value); setSheet(null); }} placeholder="Your brand" />
          </div>
          <fieldset className="sm:col-span-2">
            <legend className="mb-2 text-sm font-semibold">Simulated logo placement</legend>
            <div className="flex flex-wrap gap-2">
              {logoPlacements.map((item) => (
                <Button key={item} type="button" size="sm" variant={placement === item ? "default" : "outline"} aria-pressed={placement === item} onClick={() => { setPlacement(item); setSheet(null); }}>{item}</Button>
              ))}
            </div>
          </fieldset>
        </div>
        <ProductMockup garment={garment} primary={primary} trim={trim} accent={accent} gsm={material.gsm} brand={brand} placement={placement} />
      </div>
      <div className="mt-4">
        <Button className="h-12 w-full bg-[#FF6A00] text-base font-bold text-white hover:bg-orange-500 sm:w-auto" onClick={generate}>Generate Maker Sheet & Buyer Quote</Button>
      </div>
      {sheet && <MakerSheetCard sheet={sheet} />}
    </section>
  );
}

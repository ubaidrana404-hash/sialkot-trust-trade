import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BadgeCheck, Lock, MapPin, Plane, Sparkles, Upload, UserCheck, PackageCheck, ShieldCheck, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ProofGallery } from "@/components/proof-gallery";
import { MetricCard, OrderMilestones, PortalHeader, ProductThumbnail, SpecProofBadge } from "@/components/portal-ui";
import { landedQuote, shipModes, type ShipMode } from "@/lib/kitflow-data";

export const Route = createFileRoute("/portal")({
  head: () => ({ meta: [{ title: "Magic Order & Inspection Portal — KitFlow" }, { name: "description", content: "Customize, quote, approve samples and inspect production — no login." }, { property: "og:title", content: "Magic Order & Inspection Portal" }, { property: "og:description", content: "Zero-login buyer portal for Sialkot orders." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Portal,
});

const sampleLogos = ["CONCRETE SAINTS", "IRONCLAD", "LIFTLAB"];
const placements = ["Front Chest", "Back", "Sleeves", "All-Over Sublimation"] as const;
const materials = [
  { id: "280", label: "280 GSM Fleece Hoodie", usd: 11.5, kg: 0.65 },
  { id: "420", label: "420 GSM Fleece Hoodie", usd: 14.2, kg: 0.85 },
  { id: "c12", label: "1.2mm Cowhide Jacket", usd: 68, kg: 1.6 },
  { id: "c14", label: "1.4mm Cowhide Jacket", usd: 74, kg: 1.9 },
];
const placementUsd: Record<string, number> = { "Front Chest": 0.6, Back: 0.9, Sleeves: 0.5, "All-Over Sublimation": 2.4 };

function Portal() {
  const [logo, setLogo] = useState<{ text?: string; url?: string }>({ text: "CONCRETE SAINTS" });
  const [place, setPlace] = useState<string[]>(["Front Chest"]);
  const [upscale, setUpscale] = useState<"idle" | "running" | "done">("idle");
  const [mat, setMat] = useState(materials[1]!);
  const [mode, setMode] = useState<ShipMode>("sample-dhl");
  const [golden, setGolden] = useState(false);
  const [shipped, setShipped] = useState(false);
  const unit = mat.usd + place.reduce((s, p) => s + (placementUsd[p] ?? 0), 0);
  const q = landedQuote(unit, mat.kg, mode);
  const isLeather = mat.id.startsWith("c");

  function runUpscale() {
    setUpscale("running");
    setTimeout(() => { setUpscale("done"); toast.success("Logo upscaled to 300 DPI print-ready"); }, 1400);
  }
  const togglePlace = (p: string) => setPlace((c) => (c.includes(p) ? c.filter((x) => x !== p) : [...c, p]));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <PortalHeader badge="Buyer Magic Link Portal" />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF6A00]">Private buyer order</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">Concrete Saints × Apex Sportswear</h1><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Order #KF-104 · 500 heavyweight hoodies · Brooklyn, NY</p></div>
            <SpecProofBadge>Live SpecProof™ order</SpecProofBadge>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <MetricCard title="Order Quantity" value="500 pcs" trend="Bulk order" detail="Heavyweight hoodie" icon={PackageCheck} />
            <MetricCard title="GSM Pass Rate" value="98%" trend="421.6 GSM verified" detail="Batch 2 of 5" icon={ShieldCheck} />
            <MetricCard title="Delivery Window" value="7–10 days" trend="On schedule" detail="After final QC" icon={TrendingUp} />
          </div>
          <div className="mt-6 rounded-xl bg-slate-50 px-3 py-4 dark:bg-slate-950 sm:px-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="text-sm font-bold text-slate-900 dark:text-white">Production milestones</h2><span className="text-xs text-slate-500 dark:text-slate-400">GSM Lab QC · in progress</span></div>
            <OrderMilestones active={2} />
          </div>
        </section>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">1 · Tap-to-Place Customizer</h2>
          <div className="mt-4"><ProductThumbnail productId="p1" /></div>
          <div className="mt-4 flex flex-wrap gap-2">
            {sampleLogos.map((l) => <Button key={l} size="sm" variant={logo.text === l ? "default" : "outline"} onClick={() => { setLogo({ text: l }); setUpscale("idle"); }}>{l}</Button>)}
            <label className="inline-flex cursor-pointer items-center rounded-md border px-3 text-sm hover:bg-accent"><Upload className="mr-1 size-4" />Upload logo<input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setLogo({ url: URL.createObjectURL(f) }); setUpscale("idle"); } }} /></label>
          </div>
          <div className={`relative mt-4 grid h-56 place-items-center rounded-lg ${place.includes("All-Over Sublimation") ? "bg-linear-to-br from-sidebar to-action" : "bg-sidebar"}`}>
            <div className="relative h-44 w-40 rounded-t-[40%] rounded-b-md bg-sidebar-foreground/10 ring-1 ring-sidebar-foreground/30">
              {place.includes("Front Chest") && <LogoMark logo={logo} sharp={upscale === "done"} className="absolute left-1/2 top-10 -translate-x-1/2" />}
              {place.includes("Back") && <span className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[10px] text-sidebar-foreground/70">+ back print</span>}
              {place.includes("Sleeves") && <><span className="absolute -left-6 top-12 h-3 w-5 rounded bg-action" /><span className="absolute -right-6 top-12 h-3 w-5 rounded bg-action" /></>}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">{placements.map((p) => <Button key={p} size="sm" variant={place.includes(p) ? "default" : "outline"} onClick={() => togglePlace(p)}>{p}</Button>)}</div>
          <Button className="mt-4 w-full bg-[#FF6A00] text-white hover:bg-orange-500" disabled={upscale === "running"} onClick={runUpscale}><Sparkles className="mr-1 size-4" />{upscale === "running" ? "Upscaling…" : upscale === "done" ? "300 DPI ✓ — re-run" : "AI 300 DPI Upscale"}</Button>
          {upscale === "running" && <Progress value={66} className="mt-2 h-1.5" />}
          <p className="mt-5 text-sm font-medium">Fabric / leather</p>
          <div className="mt-2 grid grid-cols-2 gap-2">{materials.map((m) => <Button key={m.id} size="sm" variant={mat.id === m.id ? "default" : "outline"} onClick={() => setMat(m)}>{m.label}</Button>)}</div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">2 · Instant DDP Landed Quote</h2>
          <div className="mt-4 space-y-2">
            {(Object.keys(shipModes) as ShipMode[]).map((k) => (
              <button key={k} onClick={() => setMode(k)} className={`flex w-full items-center justify-between rounded-lg border p-3 text-left text-sm transition-colors ${mode === k ? "border-action bg-action/5" : "hover:bg-muted/50"}`}>
                <span className="flex items-center gap-2"><Plane className="size-4 text-action" />{shipModes[k].label}<span className="text-muted-foreground">· {shipModes[k].qty} pcs</span></span><span className="text-muted-foreground">{shipModes[k].days}</span>
              </button>
            ))}
          </div>
          <dl className="mt-4 space-y-1 text-sm">
            <Row k="Unit price (FOB Sialkot)" v={`$${unit.toFixed(2)}`} />
            <Row k="Freight / pc" v={`$${q.freightPerPc.toFixed(2)}`} />
            <Row k="UK/US duty (DDP, 12%)" v={`$${q.duty.toFixed(2)}`} />
            <div className="flex justify-between border-t pt-2 text-base font-semibold"><dt>Landed / pc</dt><dd className="text-primary tabular-nums">${q.landedPerPc.toFixed(2)}</dd></div>
            <div className="flex justify-between font-semibold"><dt>Total ({q.qty} pcs, door-delivered)</dt><dd className="tabular-nums">${q.total.toFixed(2)}</dd></div>
          </dl>
          <div className="mt-5 rounded-lg border border-warning/50 bg-warning/10 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold"><Lock className="size-4" />Golden Sample Gate</p>
            <p className="text-xs text-muted-foreground">Bulk production stays locked until you approve the physical golden sample.</p>
            <Button className="mt-3 w-full" disabled={golden} onClick={() => { setGolden(true); setMode("bulk-air"); toast.success("Golden sample approved — bulk unlocked"); }}>{golden ? "✓ Golden Sample Approved" : "Approve Golden Sample for Bulk"}</Button>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold text-slate-950 dark:text-white">3 · Live Proof Viewer</h2><SpecProofBadge>Verified batch</SpecProofBadge></div>
          <div className="relative mt-4 overflow-hidden rounded-lg bg-muted">
            <div className="grid h-56 place-items-center">
              <div className="rounded-xl border-4 border-foreground/70 bg-card px-8 py-5 text-center shadow-md"><p className="text-xs text-muted-foreground">{isLeather ? "Thickness gauge" : "GSM digital scale"}</p><p className="font-mono text-4xl font-bold">{isLeather ? (mat.id === "c12" ? "1.21 mm" : "1.39 mm") : (mat.id === "420" ? "421.6 g" : "281.3 g")}</p></div>
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-sidebar/90 px-3 py-2 font-mono text-[11px] text-sidebar-foreground tabular-nums">
              <p className="font-sans font-semibold">SpecProof · KF-104 · Batch 2 of 5</p>
              <p className="flex items-center gap-1"><MapPin className="size-3" />32.4945° N, 74.5229° E · Sialkot, PK | 2026-12-09 14:22:08 UTC</p>
            </div>
          </div>
          <div className="mt-4"><p className="mb-2 text-sm font-medium">Saved live proofs from the factory floor</p><ProofGallery orderCode="KF-104" limit={2} /></div>
          <Badge variant="secondary" className="mt-3"><BadgeCheck className="mr-1 size-3.5" />Live-camera capture · not from gallery</Badge>
          <Button className="mt-4 w-full bg-[#FF6A00] text-white hover:bg-orange-500" disabled={!golden || shipped} onClick={() => { setShipped(true); toast.success("Final shipment approved — booking freight"); }}>{shipped ? "✓ Final Shipment Approved" : golden ? "Approve Final Shipment" : "Approve golden sample first"}</Button>
        </section>

        <section className="rounded-xl border border-orange-200 bg-white p-6 shadow-sm dark:border-orange-900 dark:bg-slate-900">
          <UserCheck className="size-8 text-primary" />
          <h2 className="mt-3 text-lg font-semibold text-primary">Book On-Site Sialkot Inspector</h2>
          <p className="text-3xl font-bold">$89 <span className="text-sm font-normal text-muted-foreground">/ visit</span></p>
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
            <li>✓ AQL 2.5 random pull inspection</li><li>✓ GSM, stitch-density & measurement check</li><li>✓ Photo + video report within 24h</li><li>✓ Independent of the factory</li>
          </ul>
          <Button className="mt-4 w-full bg-[#FF6A00] text-white hover:bg-orange-500" onClick={() => toast.success("Inspector request sent — Waqas K. assigned for tomorrow 10:00 PKT")}>Book Inspector — $89</Button>
        </section>
        </div>
      </main>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between"><dt className="text-muted-foreground">{k}</dt><dd>{v}</dd></div>;
}

function LogoMark({ logo, sharp, className }: { logo: { text?: string; url?: string }; sharp: boolean; className: string }) {
  return logo.url
    ? <img src={logo.url} alt="Uploaded logo" className={`${className} h-10 w-16 object-contain ${sharp ? "" : "blur-[1.5px]"}`} />
    : <span className={`${className} whitespace-nowrap text-[10px] font-black tracking-widest text-primary-foreground ${sharp ? "" : "blur-[1px]"}`}>{logo.text}</span>;
}

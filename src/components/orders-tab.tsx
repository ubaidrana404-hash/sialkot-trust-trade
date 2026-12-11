import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Calculator, Camera, FileDown, MessageCircle, Printer, PackageCheck, ShieldCheck, Banknote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { ProofGallery } from "@/components/proof-gallery";
import { ordersQuery } from "@/lib/kitflow-queries";
import { CameraProof } from "@/components/camera-proof";
import { calcMargin, type MarginInput } from "@/lib/kitflow-data";
import { MetricCard, OrderMilestones, ProductThumbnail, SpecProofBadge } from "@/components/portal-ui";

export const specs = [
  { en: "Fabric: 420 GSM Fleece (80/20 cotton-poly)", ur: "فیبرک: 420 جی ایس ایم فلیس" },
  { en: "Stitching: Double needle, all seams", ur: "سلائی: ڈبل نیڈل" },
  { en: "Print: Puff print, front chest", ur: "پرنٹ: پف پرنٹ فرنٹ" },
  { en: "Back: Screen print, 30 cm wide", ur: "پیچھے: اسکرین پرنٹ، 30 سینٹی میٹر" },
  { en: "Colour: Jet Black · Pantone 19-0303", ur: "رنگ: کالا" },
  { en: "Sizes: S 80 · M 150 · L 150 · XL 80 · XXL 40", ur: "سائز: چھوٹا سے ڈبل ایکس ایل تک" },
  { en: "Due: 28 Dec 2026 · Pack 10/poly, 50/carton", ur: "تاریخ: 28 دسمبر · ہر تھیلے میں 10" },
];

function HoodieSvg({ back }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 120 130" className="h-32 w-28 text-primary" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M40 15 Q60 0 80 15 L105 30 L115 75 L100 78 L95 50 L95 120 L25 120 L25 50 L20 78 L5 75 L15 30 Z" />
      {back ? <rect x="38" y="40" width="44" height="30" strokeDasharray="4 3" /> : <><path d="M45 15 Q60 35 75 15" /><rect x="45" y="45" width="30" height="16" strokeDasharray="4 3" /><path d="M35 95 H85 V115 H35 Z" /></>}
      <text x="60" y={back ? 58 : 56} textAnchor="middle" fontSize="8" fill="currentColor" stroke="none">{back ? "30cm print" : "PUFF"}</text>
    </svg>
  );
}

export function OrdersTab() {
  const [cam, setCam] = useState(false);
  const orders = useQuery(ordersQuery());
  const [calc, setCalc] = useState(false);
  const [m, setM] = useState<MarginInput>({ qty: 500, fabricPerPc: 5.2, cmtPerPc: 1.6, printPerPc: 0.9, freightTotal: 850, sellPerPc: 13.5 });
  const r = calcMargin(m);
  const waText = encodeURIComponent(`Ustad ji, Order #KF-104\n500 Hoodies\n${specs.map((s) => s.ur).join("\n")}\nhttps://kitflow.com/jobs/KF-104`);
  const fields: [keyof MarginInput, string][] = [["qty", "Quantity"], ["fabricPerPc", "Fabric $/pc"], ["cmtPerPc", "CMT $/pc"], ["printPerPc", "Print $/pc"], ["freightTotal", "Freight total $"], ["sellPerPc", "Sell price $/pc"]];
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF6A00]">Production assurance</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">Orders, Urdu Sheets & Live Quality Proof</h1></div>
        <div className="flex flex-wrap gap-2">
          <Button asChild><a href={`https://wa.me/?text=${waText}`} target="_blank" rel="noreferrer"><MessageCircle className="mr-1 size-4" />Send to Ustad on WhatsApp</a></Button>
          <Button variant="outline" onClick={() => setCalc(true)}><Calculator className="mr-1 size-4" />1-Click Export Docs & Margin</Button>
          <Button variant="outline" onClick={() => window.print()}><Printer className="mr-1 size-4" />Print</Button>
          <Button className="bg-[#FF6A00] text-white hover:bg-orange-500" onClick={() => setCam(true)}><Camera className="mr-1 size-4" />Upload GSM Proof</Button>
        </div>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3 print:hidden">
        <MetricCard title="Orders in Production" value="3" trend="2 on schedule" detail="Active order book" icon={PackageCheck} />
        <MetricCard title="GSM Pass Rate" value="98%" trend="+2.4% this week" detail="Latest QC batches" icon={ShieldCheck} />
        <MetricCard title="Karigar Payouts" value="$12.8k" trend="On track" detail="Paid this month" icon={Banknote} />
      </div>
      <article className="mt-6 max-w-4xl rounded-xl border bg-card p-6 shadow-sm print:mt-0 print:border-0 print:shadow-none">
        <header className="flex items-start justify-between border-b pb-4">
          <div><p className="text-xs uppercase tracking-wider text-muted-foreground">Digital Maker Sheet · جاب شیٹ</p><h2 className="text-2xl font-bold text-primary">Order #KF-104</h2><p className="text-sm tabular-nums">500 × Heavyweight Puff-Print Hoodies (420 GSM)</p><p className="text-xs text-muted-foreground">Buyer: Concrete Saints, Brooklyn · Apex Sportswear, Sialkot</p><div className="mt-2"><SpecProofBadge>Proof collection active</SpecProofBadge></div></div>
          <QRCodeSVG value="https://kitflow.com/jobs/KF-104" size={88} />
        </header>
        <div className="my-5 rounded-xl bg-slate-50 p-4 dark:bg-slate-950 print:hidden"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-bold">Order milestones</h3><span className="text-xs font-semibold text-[#FF6A00]">GSM Lab QC · in progress</span></div><OrderMilestones active={2} /></div>
        <div className="mt-4 grid gap-6 md:grid-cols-[minmax(0,1fr)_auto]">
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="py-2">English spec</th><th className="py-2 text-right font-urdu">اردو ہدایات</th></tr></thead>
            <tbody>{specs.map((s) => <tr key={s.en} className="border-b last:border-0"><td className="py-2 pr-4">{s.en}</td><td dir="rtl" className="py-2 text-right font-urdu text-base leading-loose">{s.ur}</td></tr>)}</tbody>
          </table>
          <div className="flex gap-2 md:flex-col">
            <figure className="rounded-lg border bg-white p-2 text-center dark:bg-slate-900"><ProductThumbnail productId="p1" /><figcaption className="mt-2 text-xs">Front · سامنے</figcaption></figure>
            <figure className="rounded-lg border bg-white p-2 text-center dark:bg-slate-900"><HoodieSvg back /><figcaption className="text-xs">Back · پیچھے</figcaption></figure>
          </div>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">QC: GSM photo proof required before cutting and before packing. · کٹنگ اور پیکنگ سے پہلے جی ایس ایم کی تصویر لازمی ہے۔</p>
      </article>
      <section className="mt-8 max-w-4xl print:hidden">
        <h2 className="font-semibold">Live proofs · KF-104</h2>
        <div className="mt-3"><ProofGallery orderCode="KF-104" /></div>
        <h2 className="mt-8 font-semibold">All orders</h2>
        <div className="mt-3 space-y-2">
          {orders.isPending && <p className="text-sm text-muted-foreground">Loading orders…</p>}
          {orders.isError && <p className="text-sm text-destructive">Couldn't load orders.</p>}
          {orders.data?.map((o) => (
            <div key={o.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg border bg-card p-3 text-sm">
              <div className="min-w-0"><p className="truncate font-medium">#{o.code} · {o.qty} × {o.product}</p><p className="truncate text-xs text-muted-foreground">{o.buyer} · {o.spec}</p></div>
              <Badge variant="secondary">{o.status}</Badge>
            </div>
          ))}
        </div>
      </section>
      <CameraProof open={cam} onOpenChange={setCam} orderCode="KF-104" />
      <Dialog open={calc} onOpenChange={setCalc}>
        <DialogContent>
          <DialogHeader><DialogTitle>Export Docs & Margin — KF-104</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            {fields.map(([k, l]) => <div key={k}><Label htmlFor={k}>{l}</Label><Input id={k} type="number" value={m[k]} onChange={(e) => setM({ ...m, [k]: Number(e.target.value) })} /></div>)}
          </div>
          <div className="grid grid-cols-3 gap-2 rounded-lg bg-muted p-3 text-center text-sm">
            <div><p className="text-xs text-muted-foreground">Cost</p><p className="font-semibold">${r.cost.toFixed(0)}</p></div>
            <div><p className="text-xs text-muted-foreground">Profit</p><p className="font-semibold">${r.profit.toFixed(0)}</p></div>
            <div><p className="text-xs text-muted-foreground">Margin</p><p className={`font-semibold tabular-nums ${r.marginPct >= 15 ? "text-foreground" : "text-destructive"}`}>{r.marginPct.toFixed(1)}%</p></div>
          </div>
          <Button onClick={() => window.print()}><FileDown className="mr-1 size-4" />Export Commercial Invoice, Packing List & Job Sheet</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}

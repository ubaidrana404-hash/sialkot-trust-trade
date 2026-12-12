import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BadgeCheck, Copy, Home, Mail, Instagram, ClipboardList, Search, ShieldCheck, Sparkles, Store, Users, PackageCheck, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { MetricCard, PortalHeader, ProductThumbnail, SpecProofBadge } from "@/components/portal-ui";
import { PortalActionToolbar } from "@/components/portal-action-toolbar";
import { ProductCatalog } from "@/components/product-catalog";
import { UrduTranslator } from "@/components/urdu-translator";
import { OrdersTab } from "@/components/orders-tab";
import { ProductCustomizer } from "@/components/product-customizer";
import { leads, products, formatPrice, currencies, type Currency, type Lead } from "@/lib/kitflow-data";

export const Route = createFileRoute("/exporter")({
  head: () => ({ meta: [{ title: "Exporter Dashboard — KitFlow" }, { name: "description", content: "Find buyers, run your storefront, customize sample apparel, and prove quality." }, { property: "og:title", content: "Exporter Dashboard — KitFlow" }, { property: "og:description", content: "Apex Sportswear exporter hub." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Exporter,
});

type Tab = "home" | "leads" | "catalog" | "store" | "orders" | "customizer";
const tabs = [
  { id: "home" as const, label: "Home Hub", icon: Home },
  { id: "leads" as const, label: "Buyer Leads & Drip", icon: Users },
  { id: "catalog" as const, label: "Product Catalog", icon: Store },
  { id: "store" as const, label: "Mini-Storefront", icon: Store },
  { id: "orders" as const, label: "Orders & Quality Proof", icon: ClipboardList },
  { id: "customizer" as const, label: "Live Sample Studio", icon: Sparkles },
];

function Exporter() {
  const [tab, setTab] = useState<Tab>("home");
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <PortalHeader badge="Verified Sialkot Exporter Hub" />
      <div className="flex min-h-[calc(100vh-4rem)] flex-col md:flex-row">
        <aside className="print:hidden border-b border-slate-700 bg-[#1E293B] text-slate-100 md:w-64 md:shrink-0 md:border-b-0">
          <div className="px-5 pb-2 pt-5 text-xs font-semibold uppercase tracking-wider text-slate-400">Apex Sportswear · Sialkot</div>
          <nav aria-label="Exporter portal" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:py-3">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                aria-pressed={tab === t.id}
                className={`flex shrink-0 items-center gap-2 rounded-md border-l-2 px-3 py-2.5 text-left text-sm transition-colors ${tab === t.id ? "border-[#FF6A00] bg-white/10 font-semibold text-white" : "border-transparent text-slate-300 hover:bg-white/5 hover:text-white"}`}
              >
                <t.icon className="size-4" />{t.label}
              </button>
            ))}
          </nav>
          <div className="mx-4 mt-2 hidden rounded-xl border border-white/10 bg-white/5 p-3 md:block">
            <div className="flex items-center gap-2 text-xs font-semibold"><ShieldCheck className="size-4 text-emerald-400" />SpecProof™ enabled</div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">Factory checks and batch evidence in one trade workspace.</p>
          </div>
        </aside>
        <main className="print:p-0 min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <PortalActionToolbar actions={[
            { label: "Find buyers", icon: Search, onClick: () => setTab("leads") },
            { label: "Open product catalog", icon: Store, onClick: () => setTab("catalog") },
            { label: "Review orders & proof", icon: ClipboardList, onClick: () => setTab("orders") },
            { label: "Customize a sample", icon: Sparkles, onClick: () => setTab("customizer") },
          ]} />
          {tab === "home" && <HomeHub go={setTab} />}
          {tab === "leads" && <LeadsTab />}
          {tab === "catalog" && <ProductCatalog editable />}
          {tab === "store" && <StoreTab />}
          {tab === "orders" && <OrdersTab />}
          {tab === "customizer" && <ProductCustomizer />}
        </main>
      </div>
    </div>
  );
}

function HomeHub({ go }: { go: (t: Tab) => void }) {
  const cards = [
    { title: "Find Buyers", desc: "8 new UK/US brands match your niches this week.", icon: Search, tab: "leads" as const },
    { title: "Catalog & Order Links", desc: "6 live products · 3 buyers viewed today.", icon: Store, tab: "store" as const },
    { title: "Quality Proof & Vendors", desc: "12 karigars · 2 proofs awaiting review.", icon: BadgeCheck, tab: "orders" as const },
  ];
  const metrics = [["GSM test pass rate", 98], ["On-time delivery", 92], ["Buyer reviews", 95], ["Vendor proof coverage", 89]] as const;
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF6A00]">Exporter workspace</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">Assalam-o-Alaikum, Apex Sportswear 👋</h1><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Here's what's moving today.</p></div>
        <SpecProofBadge>Factory verified · 94/100</SpecProofBadge>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard title="Active RFQs" value="12" trend="+18% this week" detail="Across 4 markets" icon={TrendingUp} />
        <MetricCard title="Verified Leads" value={`${leads.length}`} trend="+12% this week" detail="Matched to your catalog" icon={Users} />
        <MetricCard title="Orders in Production" value="3" trend="2 on schedule" detail="Across 12 active jobs" icon={PackageCheck} />
        <MetricCard title="GSM Pass Rate" value="98%" trend="+2.4% this week" detail="Latest QC batches" icon={BadgeCheck} />
        <MetricCard title="Karigar Payouts" value="$12.8k" trend="On track" detail="Paid this month" icon={ShieldCheck} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid gap-4 sm:grid-cols-3">
          {cards.map((c) => (
            <button key={c.title} onClick={() => go(c.tab)} className="rounded-xl border bg-card p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-action hover:shadow-md">
              <c.icon className="size-8 text-primary" />
              <h2 className="mt-4 text-lg font-semibold">{c.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
            </button>
          ))}
        </div>
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Factory Trust Score</h2><Badge variant="secondary"><span className="mr-1 size-2 animate-pulse rounded-full bg-action" />Live</Badge></div>
          <p className="mt-3 inline-flex items-baseline rounded-lg bg-success px-4 py-2 text-5xl font-bold text-success-foreground tabular-nums">94<span className="text-xl">/100</span></p>
          <p className="text-xs text-muted-foreground">Top 6% of Sialkot exporters</p>
          <div className="mt-4 space-y-3">
            {metrics.map(([k, v]) => (
              <div key={k}>
                <div className="flex justify-between text-xs">
                  <span>{k}</span>
                  {k === "GSM test pass rate" ? (
                    <span className="flex items-center gap-2">
                      <Badge className="bg-success text-success-foreground hover:bg-success/90">
                        GSM Passed
                      </Badge>
                      <span className="tabular-nums">{v}%</span>
                    </span>
                  ) : (
                    <span className="tabular-nums">{v}%</span>
                  )}
                </div>
                <Progress value={v} className="mt-1 h-1.5" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-6"><UrduTranslator /></div>
    </div>
  );
}

function LeadsTab() {
  const [niche, setNiche] = useState("All");
  const [pitch, setPitch] = useState<Lead | null>(null);
  const sentToday = 6;
  const niches = ["All", ...Array.from(new Set(leads.map((l) => l.niche)))];
  const rows = niche === "All" ? leads : leads.filter((l) => l.niche === niche);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF6A00]">Pipeline</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">Buyer Leads & Drip Queue</h1></div><SpecProofBadge>Verified buyer network</SpecProofBadge></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <MetricCard title="Verified Leads" value={`${leads.length}`} trend="+12% this week" detail="Across UK & US" icon={Users} />
        <MetricCard title="Active RFQs" value="12" trend="+18% this week" detail="Ready for a quote" icon={TrendingUp} />
        <MetricCard title="Reply Rate" value="24%" trend="+4% this week" detail="Safe Drip Queue" icon={Mail} />
      </div>
      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between text-sm"><span className="font-medium">Safe Drip Queue (Max 10/day)</span><span className="text-muted-foreground">{sentToday}/10 sent today · next in 42 min</span></div>
        <Progress value={sentToday * 10} className="mt-2 h-2" />
        <p className="mt-2 text-xs text-muted-foreground">Domain & IG account health: Good — staying under spam thresholds.</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {niches.map((n) => (
          <Button key={n} size="sm" variant={niche === n ? "default" : "outline"} onClick={() => setNiche(n)}>{n}</Button>
        ))}
      </div>
      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <Table>
          <TableHeader><TableRow className="bg-slate-100/80 hover:bg-slate-100/80 dark:bg-slate-800/70 dark:hover:bg-slate-800/70"><TableHead className="font-bold text-slate-600 dark:text-slate-300">Brand</TableHead><TableHead className="font-bold text-slate-600 dark:text-slate-300">Market</TableHead><TableHead className="font-bold text-slate-600 dark:text-slate-300">Niche</TableHead><TableHead className="font-bold text-slate-600 dark:text-slate-300">Instagram</TableHead><TableHead className="font-bold text-slate-600 dark:text-slate-300">Typical MOQ</TableHead><TableHead className="font-bold text-slate-600 dark:text-slate-300">Status</TableHead><TableHead /></TableRow></TableHeader>
          <TableBody>
            {rows.map((l) => (
              <TableRow key={l.id}>
                <TableCell className="font-medium">{l.brand}</TableCell>
                <TableCell>{l.country === "UK" ? "🇬🇧" : "🇺🇸"} {l.city}</TableCell>
                <TableCell><Badge variant="secondary">{l.niche}</Badge></TableCell>
                <TableCell className="text-muted-foreground">{l.ig} · {l.followers}</TableCell>
                <TableCell>{l.moq}</TableCell>
                <TableCell><Badge className={l.status === "Replied" ? "bg-secondary text-secondary-foreground" : l.status === "Queued" ? "bg-warning text-warning-foreground" : ""} variant={l.status === "New" ? "outline" : "default"}>{l.status}</Badge></TableCell>
                <TableCell><Button size="sm" className="bg-[#FF6A00] text-white hover:bg-orange-500" onClick={() => setPitch(l)}><Sparkles className="mr-1 size-4" />Send Quote</Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Dialog open={pitch !== null} onOpenChange={(o) => !o && setPitch(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>AI Pitch for {pitch?.brand}</DialogTitle></DialogHeader>
          {pitch && (
            <div className="space-y-4 text-sm">
              <div className="rounded-lg border p-4">
                <p className="mb-2 flex items-center gap-1 font-medium"><Mail className="size-4" />Email</p>
                <p className="text-muted-foreground">Subject: {pitch.niche} samples for {pitch.brand} — 280 GSM, lab-verified</p>
                <p className="mt-2 whitespace-pre-line">{`Hi ${pitch.brand} team,\n\nLoved your latest drop. We're Apex Sportswear, a Sialkot factory (Trust Score 94/100) making ${pitch.niche.toLowerCase()} for UK/US labels. Every batch ships with SpecProof — GSM test photos, stitch-density checks and live production logs.\n\nWe can match your ${pitch.moq} runs at FOB pricing, with samples in 7 days. Here's our zero-login catalog: kitflow.com/apex-sportswear\n\nBest,\nUsman — Apex Sportswear`}</p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="mb-2 flex items-center gap-1 font-medium"><Instagram className="size-4" />IG DM to {pitch.ig}</p>
                <p>Hey! 🔥 Big fan of your fits. We manufacture {pitch.niche.toLowerCase()} in Sialkot with verified fabric specs — happy to send a free tech-pack sample. Catalog 👉 kitflow.com/apex-sportswear</p>
              </div>
              <Button className="w-full bg-[#FF6A00] text-white hover:bg-orange-500" onClick={() => { toast.success(`Added ${pitch.brand} to Safe Drip Queue`); setPitch(null); }}>Add to Safe Drip Queue</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StoreTab() {
  const [currency, setCurrency] = useState<Currency>("USD");
  const [choice, setChoice] = useState<Record<string, string>>({});
  const url = "https://kitflow.com/apex-sportswear";
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-primary">Mini-Storefront & Catalog</h1>
        <div className="flex gap-2">
          <Select value={currency} onValueChange={(v) => setCurrency(v as Currency)}>
            <SelectTrigger className="w-28" aria-label="Currency"><SelectValue /></SelectTrigger>
            <SelectContent>{(Object.keys(currencies) as Currency[]).map((c) => <SelectItem key={c} value={c}>{c} {currencies[c].symbol}</SelectItem>)}</SelectContent>
          </Select>
          <Button className="bg-[#FF6A00] text-white hover:bg-orange-500" onClick={() => { void navigator.clipboard?.writeText(url); toast.success("Zero-login buyer link copied"); }}><Copy className="mr-1 size-4" />Generate Magic Link</Button>
        </div>
      </div>
      <div className="mt-6 overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="flex items-center gap-2 border-b bg-muted px-4 py-2 text-xs text-muted-foreground"><span className="size-2.5 rounded-full bg-destructive" /><span className="size-2.5 rounded-full bg-muted-foreground/50" /><span className="size-2.5 rounded-full bg-action" /><span className="ml-2 rounded bg-background px-3 py-1">{url}</span></div>
        <div className="p-6">
          <div className="flex flex-wrap items-center gap-3"><h2 className="text-xl font-bold text-primary">Apex Sportswear</h2><SpecProofBadge>SpecProof™ Verified · 94</SpecProofBadge><span className="text-sm text-muted-foreground">Est. 2004 · Sialkot, Pakistan · BSCI · OEKO-TEX</span></div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((p) => {
              const sel = p.options.find((o) => o.label === choice[p.id]) ?? p.options[0];
              return (
                <div key={p.id} className="rounded-lg border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
                  <ProductThumbnail productId={p.id} />
                  <Badge variant="secondary">{p.category}</Badge>
                  <h3 className="mt-2 font-medium">{p.name}</h3>
                  <ToggleGroup type="single" size="sm" variant="outline" className="mt-3 flex-wrap justify-start" value={sel?.label ?? ""} onValueChange={(v) => v && setChoice((c) => ({ ...c, [p.id]: v }))}>
                    {p.options.map((o) => <ToggleGroupItem key={o.label} value={o.label} className="text-xs">{o.label}</ToggleGroupItem>)}
                  </ToggleGroup>
                  <p className="mt-3 text-lg font-semibold text-primary tabular-nums">{formatPrice(p.usd + (sel?.usd ?? 0), currency)} <span className="text-xs font-normal text-muted-foreground">/ pc · MOQ {p.moq}</span></p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

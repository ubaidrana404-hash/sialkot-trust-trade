import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, Globe2, Mail, PackageCheck, ShieldCheck, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MetricCard, PortalHeader, SpecProofBadge } from "@/components/portal-ui";
import { PortalActionToolbar } from "@/components/portal-action-toolbar";
import { ProductCatalog } from "@/components/product-catalog";
import { ProductCustomizer } from "@/components/product-customizer";

export const Route = createFileRoute("/buyer")({
  head: () => ({ meta: [{ title: "Buyer Magic Link — KitFlow" }, { name: "description", content: "Global buyers sign in with a magic link." }, { property: "og:title", content: "Buyer Magic Link — KitFlow" }, { property: "og:description", content: "Passwordless buyer access." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  validateSearch: (search: Record<string, unknown>) =>
    typeof search["productId"] === "string" ? { productId: search["productId"] } : {},
  component: Buyer,
});

function Buyer() {
  const { productId } = Route.useSearch();
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <PortalHeader badge="Buyer Magic Link Portal" />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
        <PortalActionToolbar actions={[
          { label: "Browse product catalog", onClick: () => document.getElementById("buyer-catalog")?.scrollIntoView({ behavior: "smooth" }) },
          { label: "Open buyer order portal", onClick: () => window.location.assign("/portal") },
          { label: "Enter business email", onClick: () => document.getElementById("buyer-email")?.focus() },
        ]} />
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <section>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FF6A00]">Global sourcing, verified</p>
            <h1 className="mt-3 max-w-xl text-4xl font-black tracking-tight text-slate-950 dark:text-white sm:text-5xl">Your Sialkot supply chain, in the clear.</h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">Access product specs, live production milestones, and factory-floor proof from one private order link.</p>
            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              <MetricCard title="Orders in Production" value="3" trend="On schedule" detail="Live tracking" icon={PackageCheck} />
              <MetricCard title="GSM Pass Rate" value="98%" trend="+2.4% this week" detail="Verified batches" icon={ShieldCheck} />
              <MetricCard title="Supplier Network" value="94/100" trend="Top 6%" detail="Sialkot trust score" icon={TrendingUp} />
            </div>
            <div className="mt-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/50">
              <Globe2 className="size-5 shrink-0 text-emerald-700 dark:text-emerald-300" />
              <p className="text-sm text-emerald-900 dark:text-emerald-100"><strong>Trade with confidence.</strong> Every supplier is SpecProof™ audited with verifiable production evidence.</p>
            </div>
          </section>
          <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-[#FF6A00] via-orange-400 to-emerald-400" />
            <Badge className="border border-orange-200 bg-orange-50 text-[#C94F00] hover:bg-orange-50 dark:border-orange-900 dark:bg-orange-950 dark:text-orange-300">DOOR B · PRIVATE BUYER ACCESS</Badge>
            <Mail className="mt-5 size-8 text-[#FF6A00]" />
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">Welcome back, buyer</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Use your supplier invite to open the order portal. No password, ever.</p>
            <label htmlFor="buyer-email" className="mt-6 block text-sm font-semibold">Business email</label>
            <Input id="buyer-email" className="mt-2 h-11" type="email" placeholder="sourcing@yourbrand.co.uk" />
            <Button asChild className="mt-3 h-11 w-full bg-[#FF6A00] font-bold text-white hover:bg-orange-500"><Link to="/portal">Open Buyer Portal <span aria-hidden="true">→</span></Link></Button>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-4">
              <SpecProofBadge>Audited suppliers</SpecProofBadge>
              <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400"><BadgeCheck className="size-3.5 text-emerald-600" />Secure magic-link access</span>
            </div>
          </section>
        </div>
        <ProductCustomizer
          {...(productId ? { initialProductId: productId } : {})}
          submitLabel="Submit Custom Tech Pack & Request Sample"
        />
        <div id="buyer-catalog" className="mt-12 scroll-mt-24 border-t border-slate-200 pt-8 dark:border-slate-800">
          <ProductCatalog />
        </div>
      </main>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, BadgeCheck, Factory, Globe2, Hammer } from "lucide-react";
import { TopBar } from "@/components/top-bar";
import { Badge } from "@/components/ui/badge";
import { products, formatPrice, type Currency } from "@/lib/kitflow-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "KitFlow / SpecProof — Verified Sialkot Manufacturing" },
      { name: "description", content: "B2B marketplace connecting Sialkot sportswear, streetwear and leather makers with UK/US buyers, backed by quality proof." },
      { property: "og:title", content: "KitFlow / SpecProof" },
      { property: "og:description", content: "Verified Sialkot makers. Spec-proofed samples. Zero-login buyer links." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const doors = [
  { to: "/exporter" as const, tag: "Door A", title: "Exporter / Brand Owner", desc: "Find buyers, run your storefront, prove quality.", icon: Factory },
  { to: "/buyer" as const, tag: "Door B", title: "Global Buyer", desc: "Magic link access — browse verified specs, no password.", icon: Globe2 },
  { to: "/maker" as const, tag: "Door C", title: "Local Sialkot Maker / Karigar", desc: "Get job cards, upload proof photos, get paid on time.", icon: Hammer },
];

function Index() {
  const [currency, setCurrency] = useState<Currency>("USD");
  return (
    <div className="min-h-screen">
      <TopBar currency={currency} onCurrency={setCurrency} />
      <section className="mx-auto max-w-7xl px-4 py-14">
        <Badge className="bg-success text-success-foreground hover:bg-success/90"><BadgeCheck className="mr-1 size-3.5" /> 412 SpecProof-verified factories in Sialkot</Badge>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-primary md:text-5xl">Source sportswear & leather from Sialkot — with proof, not promises.</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">GSM-tested fabric, measured hide thickness and photo-logged production for every order. Choose your door to jump in — no password needed in this demo.</p>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {doors.map((d) => (
            <Link key={d.to} to={d.to} className="group rounded-xl border bg-card p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-action hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"><span className="rounded bg-muted px-2 py-0.5">{d.tag}</span></span>
                <d.icon className="size-6 text-primary" />
              </div>
              <h2 className="mt-4 text-xl font-semibold text-foreground">{d.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{d.desc}</p>
              <span className="mt-4 inline-flex items-center text-sm font-medium text-primary">Enter <ArrowRight className="ml-1 size-4 transition group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </section>
      <section className="border-t bg-card">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <h2 className="text-2xl font-semibold text-primary">Trending verified products</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <div key={p.id} className="rounded-lg border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
                <div className="flex items-center justify-between"><Badge variant="secondary">{p.category}</Badge><Badge className="bg-success text-success-foreground hover:bg-success/90"><BadgeCheck className="mr-1 size-3.5" />SpecProof</Badge></div>
                <h3 className="mt-3 font-medium">{p.name}</h3>
                <p className="text-sm text-muted-foreground">{p.options[0]?.label} · MOQ {p.moq}</p>
                <p className="mt-2 text-lg font-semibold text-primary tabular-nums">{formatPrice(p.usd, currency)} <span className="text-xs font-normal text-muted-foreground">/ pc FOB Sialkot</span></p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-6 text-xs text-muted-foreground">
          <span>© 2026 KitFlow / SpecProof · Sialkot, Pakistan</span>
          <Link to="/admin" className="hover:text-primary">Super Admin</Link>
        </div>
      </footer>
    </div>
  );
}

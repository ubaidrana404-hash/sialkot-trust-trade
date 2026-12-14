import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, BadgeCheck, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { products } from "@/lib/kitflow-data";
import { generateStudioProductImage } from "@/lib/studio-product-image";
import type { GarmentView } from "@/lib/garment-views";
import { getProductViews } from "@/lib/product-views";

export function PortalHeader({ badge }: { badge: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0F172A] text-white shadow-lg shadow-slate-950/10">
      <div className="mx-auto flex min-h-16 max-w-[1440px] items-center gap-3 px-4 py-2 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="KitFlow marketplace">
          <span className="grid size-9 place-items-center rounded-lg bg-[#FF6A00] text-lg font-black text-white shadow-lg shadow-orange-500/20">K</span>
          <span className="hidden leading-tight sm:block">
            <span className="block font-extrabold tracking-tight">KitFlow<span className="text-[#FF6A00]">.</span></span>
            <span className="block text-[9px] font-semibold tracking-[0.18em] text-slate-400">TRADE WITH PROOF</span>
          </span>
        </Link>
        <Link to="/" className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white sm:ml-3 sm:text-sm">
          <ArrowLeft className="size-4" /> <span className="hidden sm:inline">Back to Marketplace</span><span className="sm:hidden">Marketplace</span>
        </Link>
        <div className="ml-auto flex min-w-0 items-center gap-2">
          <Badge className="max-w-[min(48vw,25rem)] truncate border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-slate-100 hover:bg-white/10 sm:text-xs">{badge}</Badge>
          <ThemeToggle className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white" />
        </div>
      </div>
    </header>
  );
}

export function MetricCard({ title, value, trend, detail, icon: Icon }: {
  title: string;
  value: string;
  trend: string;
  detail: string;
  icon: LucideIcon;
}) {
  return (
    <article className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-[#FF6A00] via-orange-400 to-emerald-400" />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 tabular-nums dark:text-white">{value}</p>
        </div>
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-orange-50 text-[#FF6A00] dark:bg-orange-950/50">
          <Icon className="size-4" />
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <Badge className="border-0 bg-emerald-50 px-2 text-[10px] font-bold text-emerald-700 hover:bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-300">{trend}</Badge>
        <span className="truncate text-[10px] text-slate-500 dark:text-slate-400">{detail}</span>
      </div>
    </article>
  );
}

export function SpecProofBadge({ children = "SpecProof™ Verified" }: { children?: ReactNode }) {
  return (
    <Badge className="inline-flex items-center gap-1 border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
      <BadgeCheck className="size-3.5" />{children}
    </Badge>
  );
}

const milestones = ["Fabric Cut", "Stitching", "GSM Lab QC", "Dispatched"] as const;
const fullSleeveCatalogProducts = new Set([
  "hoodie",
  "zip-hoodie",
  "sweatshirt",
  "track",
  "biker-jacket",
  "varsity-jacket",
  "racing-suit",
  "windbreaker",
  "moto-racing-jacket",
]);

export function OrderMilestones({ active = 2 }: { active?: number }) {
  return (
    <ol aria-label="Order production milestones" className="grid grid-cols-4">
      {milestones.map((label, index) => {
        const complete = index < active;
        const current = index === active;
        return (
          <li key={label} className="relative flex min-w-0 flex-col items-center text-center">
            {index > 0 && <span aria-hidden="true" className={`absolute right-1/2 top-2.5 h-0.5 w-full ${index <= active ? "bg-emerald-400" : "bg-slate-200 dark:bg-slate-700"}`} />}
            <span className={`relative z-10 size-5 rounded-full border-2 ${complete ? "border-emerald-500 bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]" : current ? "border-[#FF6A00] bg-white shadow-[0_0_14px_rgba(255,106,0,0.45)] dark:bg-slate-900" : "border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900"}`}>
              {complete && <span className="absolute inset-1 rounded-full bg-white" />}
            </span>
            <span className={`mt-2 max-w-full px-1 text-[9px] font-semibold leading-tight sm:text-[11px] ${current ? "text-[#FF6A00]" : complete ? "text-emerald-700 dark:text-emerald-400" : "text-slate-400"}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function ProductThumbnail({ productId, view = "Front" }: { productId: string; view?: GarmentView }) {
  const product = products.find((item) => item.id === productId);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!product || !canvasRef.current) return;
    generateStudioProductImage(canvasRef.current, {
      garmentId: product.garmentId,
      primary: product.category === "Leather" ? "#20252b" : "#31566a",
      trim: "#151a20",
      sleeveLength: !getProductViews(product.garmentId).includes("Left Sleeve")
        ? "Sleeveless"
        : fullSleeveCatalogProducts.has(product.garmentId)
          ? "Full Sleeve"
          : "Half Sleeve",
      view,
    });
  }, [product, view]);
  if (!product) return null;
  return (
    <div className="group relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
      <canvas
        ref={canvasRef}
        width={640}
        height={480}
        role="img"
        aria-label={`${product.name} studio product visual`}
        className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
    </div>
  );
}

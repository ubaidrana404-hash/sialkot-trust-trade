import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  Factory,
  Globe2,
  Hammer,
  Headphones,
  PackageCheck,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { products, formatPrice, type Currency } from "@/lib/kitflow-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "KitFlow / SpecProof — Verified Sialkot Manufacturing" },
      {
        name: "description",
        content:
          "B2B marketplace connecting Sialkot sportswear, streetwear and leather makers with UK/US buyers, backed by quality proof.",
      },
      { property: "og:title", content: "KitFlow / SpecProof" },
      {
        property: "og:description",
        content: "Verified Sialkot makers. Spec-proofed samples. Zero-login buyer links.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const categories = ["All Categories", "Sportswear", "Leather", "Combat Gear"] as const;
type ProductCategory = (typeof categories)[number];

const doors = [
  {
    to: "/exporter" as const,
    tag: "DOOR A",
    title: "Exporter / Brand Owner",
    desc: "Find global buyers, run your storefront and prove every batch.",
    icon: Factory,
    iconStyle: "bg-orange-400/15 text-orange-300 ring-orange-300/20",
  },
  {
    to: "/buyer" as const,
    tag: "DOOR B",
    title: "Global Buyer",
    desc: "Browse verified specs and access your sourcing portal by magic link.",
    icon: Globe2,
    iconStyle: "bg-sky-400/15 text-sky-300 ring-sky-300/20",
  },
  {
    to: "/maker" as const,
    tag: "DOOR C",
    title: "Local Maker / Karigar",
    desc: "Pick up job cards, share production proof and get paid on time.",
    icon: Hammer,
    iconStyle: "bg-emerald-400/15 text-emerald-300 ring-emerald-300/20",
  },
];

const productImages: Record<string, { src: string; alt: string; label: string; tier: string }> = {
  p1: {
    src: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=85",
    alt: "Premium heavyweight sportswear hoodie",
    label: "280–400 GSM",
    tier: "500+ pcs",
  },
  p2: {
    src: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=85",
    alt: "Crafted black leather biker jacket",
    label: "Genuine leather",
    tier: "500+ pcs",
  },
  p3: {
    src: "https://images.unsplash.com/photo-1506629905607-d9c297d49d7d?auto=format&fit=crop&w=1000&q=85",
    alt: "Performance training apparel",
    label: "240 GSM",
    tier: "500+ pcs",
  },
  p4: {
    src: "https://images.unsplash.com/photo-1517438322307-e67111335449?auto=format&fit=crop&w=1000&q=85",
    alt: "Boxing and combat sports training gear",
    label: "12 oz · Cowhide",
    tier: "500+ pcs",
  },
  p5: {
    src: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1000&q=85",
    alt: "Football teamwear ready for custom production",
    label: "Custom team kits",
    tier: "500+ pcs",
  },
  p6: {
    src: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=85",
    alt: "Premium cotton compression training tee",
    label: "220–280 GSM",
    tier: "500+ pcs",
  },
};

const productCategories: Record<string, ProductCategory> = {
  p1: "Sportswear",
  p2: "Leather",
  p3: "Sportswear",
  p4: "Combat Gear",
  p5: "Sportswear",
  p6: "Sportswear",
};

const productTrust = [
  "5 yrs verified",
  "4.9★ supplier rating",
  "98% on-time delivery",
  "GSM SpecProof™",
];

function Index() {
  const [currency, setCurrency] = useState<Currency>("USD");
  const [category, setCategory] = useState<ProductCategory>("All Categories");
  const [searchText, setSearchText] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const visibleProducts = useMemo(() => {
    const query = appliedSearch.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        category === "All Categories" || productCategories[product.id] === category;
      const matchesSearch =
        !query ||
        `${product.name} ${product.category} ${product.options.map((option) => option.label).join(" ")}`
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [appliedSearch, category]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch(searchText);
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-50 shadow-lg shadow-slate-950/10">
        <div className="bg-[#0F172A] text-white">
          <div className="mx-auto flex max-w-[1440px] items-center gap-5 px-4 py-3 sm:px-6 lg:gap-8">
            <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="KitFlow home">
              <span className="grid size-10 place-items-center rounded-xl bg-[#FF6A00] shadow-lg shadow-orange-500/20">
                <span className="text-xl font-black tracking-tighter text-white">K</span>
              </span>
              <span className="leading-tight">
                <span className="block text-lg font-extrabold tracking-tight text-white">
                  KitFlow<span className="text-[#FF6A00]">.</span>
                </span>
                <span className="block text-[10px] font-semibold tracking-[0.19em] text-slate-400">
                  TRADE WITH PROOF
                </span>
              </span>
            </Link>

            <form onSubmit={handleSearch} className="hidden min-w-0 flex-1 md:flex">
              <label className="sr-only" htmlFor="market-search">
                Search products and suppliers
              </label>
              <div className="flex w-full overflow-hidden rounded-xl bg-white ring-1 ring-white/15 focus-within:ring-2 focus-within:ring-[#FF6A00]">
                <div className="relative hidden shrink-0 border-r border-slate-200 sm:block">
                  <label className="sr-only" htmlFor="search-category">
                    Product category
                  </label>
                  <select
                    id="search-category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value as ProductCategory)}
                    className="h-full appearance-none bg-slate-50 py-3 pl-4 pr-9 text-sm font-medium text-slate-700 outline-none"
                  >
                    {categories.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-500"
                  />
                </div>
                <input
                  id="market-search"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder="Search products, factories or specifications"
                  className="min-w-0 flex-1 px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  className="flex shrink-0 items-center gap-2 bg-[#FF6A00] px-5 text-sm font-bold text-white transition-colors hover:bg-orange-500"
                >
                  <Search aria-hidden="true" className="size-4" />
                  <span>Search</span>
                </button>
              </div>
            </form>

            <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
              <label className="sr-only" htmlFor="currency-picker">
                Display currency
              </label>
              <div className="relative hidden sm:block">
                <select
                  id="currency-picker"
                  value={currency}
                  onChange={(event) => setCurrency(event.target.value as Currency)}
                  className="h-10 appearance-none rounded-lg border border-white/15 bg-white/5 py-2 pl-3 pr-8 text-sm font-semibold text-white outline-none hover:bg-white/10 focus:ring-2 focus:ring-orange-400"
                >
                  {(["USD", "GBP", "EUR", "PKR"] as const).map((code) => (
                    <option className="text-slate-900" key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 top-1/2 size-3.5 -translate-y-1/2 text-slate-300"
                />
              </div>
              <Link
                to="/buyer"
                className="hidden rounded-lg border border-white/20 px-4 py-2.5 text-sm font-bold text-white transition hover:border-[#FF6A00] hover:bg-[#FF6A00] sm:inline-flex"
              >
                Post RFQ
              </Link>
            </div>
          </div>
          <form onSubmit={handleSearch} className="px-4 pb-3 md:hidden">
            <label className="sr-only" htmlFor="mobile-market-search">
              Search products and suppliers
            </label>
            <div className="flex overflow-hidden rounded-lg bg-white">
              <input
                id="mobile-market-search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search products or factories"
                className="min-w-0 flex-1 px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
              <button
                type="submit"
                aria-label="Search"
                className="bg-[#FF6A00] px-4 text-white hover:bg-orange-500"
              >
                <Search aria-hidden="true" className="size-4" />
              </button>
            </div>
          </form>
        </div>

        <nav aria-label="Marketplace navigation" className="bg-[#1E293B] text-slate-200">
          <div className="mx-auto flex max-w-[1440px] items-center gap-1 overflow-x-auto px-4 sm:px-6">
            <a
              href="#products"
              className="flex shrink-0 items-center gap-2 py-3 pr-4 text-sm font-bold text-white hover:text-orange-300"
            >
              <span className="text-lg leading-none">☰</span> All Categories
            </a>
            <span className="h-5 w-px shrink-0 bg-white/15" />
            <a
              href="#products"
              className="shrink-0 px-3 py-3 text-xs font-medium hover:text-white sm:text-sm"
            >
              Verified Sialkot Factories
            </a>
            <a
              href="#products"
              className="shrink-0 px-3 py-3 text-xs font-medium hover:text-white sm:text-sm"
            >
              Ready to Ship
            </a>
            <a
              href="#products"
              className="shrink-0 px-3 py-3 text-xs font-medium hover:text-white sm:text-sm"
            >
              Custom OEM / Private Label
            </a>
            <a
              href="#assurance"
              className="shrink-0 px-3 py-3 text-xs font-medium hover:text-white sm:text-sm"
            >
              GSM SpecProof™
            </a>
            <a
              href="#assurance"
              className="shrink-0 px-3 py-3 text-xs font-medium hover:text-white sm:text-sm"
            >
              Buyer Protection
            </a>
            <div className="ml-auto shrink-0 py-1.5">
              <ThemeToggle />
            </div>
          </div>
        </nav>
      </header>

      <main>
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#172554] to-[#1E3A8A] text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 opacity-25 [background-image:linear-gradient(rgba(148,163,184,.16)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,.16)_1px,transparent_1px)] [background-size:52px_52px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-36 -top-56 -z-10 size-[600px] rounded-full border border-blue-200/10 [box-shadow:0_0_0_70px_rgba(255,255,255,.025),0_0_0_140px_rgba(255,255,255,.02)]"
          />
          <div className="mx-auto max-w-[1440px] px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:pb-20">
            <div className="grid gap-10 lg:grid-cols-[1fr_0.78fr] lg:items-center lg:gap-14">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/20 bg-white/[0.08] px-3.5 py-2 text-xs font-semibold tracking-wide text-blue-100 backdrop-blur">
                  <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,.8)]" />
                  THE GLOBAL SOURCING GATEWAY TO SIALKOT
                </div>
                <h1 className="mt-6 max-w-3xl text-4xl font-black leading-[1.07] tracking-tight text-white sm:text-5xl lg:text-[3.65rem]">
                  Source better.
                  <span className="block text-orange-400">Trade with proof.</span>
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-7 text-blue-100/80 sm:text-lg">
                  Discover world-class sportswear, leather and combat gear — made by verified
                  Sialkot factories and backed by real production evidence.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-semibold text-white/90">
                  <span className="inline-flex items-center gap-2">
                    <Factory className="size-4 text-orange-300" />
                    412+ verified factories
                  </span>
                  <span className="hidden text-white/30 sm:inline">•</span>
                  <span className="inline-flex items-center gap-2">
                    <BadgeCheck className="size-4 text-emerald-300" />
                    100% GSM lab tested
                  </span>
                  <span className="hidden text-white/30 sm:inline">•</span>
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="size-4 text-sky-300" />
                    Escrow protected
                  </span>
                </div>
                <a
                  href="#products"
                  className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#FF6A00] px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-orange-950/25 transition hover:-translate-y-0.5 hover:bg-orange-500"
                >
                  Explore verified products <ArrowDown aria-hidden="true" className="size-4" />
                </a>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                {doors.map((door) => (
                  <Link
                    key={door.to}
                    to={door.to}
                    className="group rounded-2xl border border-white/15 bg-white/[0.08] p-4 shadow-xl shadow-slate-950/10 backdrop-blur-md transition duration-200 hover:-translate-y-1 hover:border-white/30 hover:bg-white/[0.13] sm:p-5 lg:flex lg:items-center lg:gap-4"
                  >
                    <span
                      className={`grid size-11 shrink-0 place-items-center rounded-xl ring-1 ${door.iconStyle}`}
                    >
                      <door.icon aria-hidden="true" className="size-5" />
                    </span>
                    <span className="mt-4 block min-w-0 lg:mt-0 lg:flex-1">
                      <span className="text-[10px] font-extrabold tracking-[0.16em] text-blue-200/70">
                        {door.tag}
                      </span>
                      <span className="mt-1 block text-base font-bold text-white">
                        {door.title}
                      </span>
                      <span className="mt-1 hidden text-xs leading-5 text-blue-100/65 sm:block">
                        {door.desc}
                      </span>
                    </span>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-orange-300 group-hover:text-orange-200 lg:mt-0 lg:shrink-0">
                      Launch Portal{" "}
                      <ArrowRight
                        aria-hidden="true"
                        className="size-3.5 transition-transform group-hover:translate-x-1"
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <div className="border-t border-white/10 bg-slate-950/20">
            <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-x divide-white/10 px-4 sm:px-6 md:grid-cols-4">
              {[
                ["412+", "Audited Sialkot factories"],
                ["100%", "GSM checks on SpecProof™"],
                ["24–48h", "Typical sample dispatch"],
                ["40+", "Export markets reached"],
              ].map(([value, label]) => (
                <div key={label} className="px-3 py-4 text-center sm:px-6 sm:py-5">
                  <div className="text-xl font-black tracking-tight text-white sm:text-2xl">
                    {value}
                  </div>
                  <div className="mt-1 text-[10px] font-medium text-blue-100/65 sm:text-xs">
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="products"
          className="scroll-mt-32 bg-slate-50 py-12 dark:bg-slate-950 sm:py-16"
        >
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#E65F00]">
                  <Sparkles aria-hidden="true" className="size-4" /> Sourced in Sialkot
                </div>
                <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                  Trending verified products
                </h2>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  Factory-direct pricing, transparent specs and proof you can trust.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    aria-pressed={category === item}
                    className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                      category === item
                        ? "border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {appliedSearch && (
              <div className="mt-6 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-900">
                <span className="text-slate-600 dark:text-slate-300">
                  Results for{" "}
                  <strong className="text-slate-900 dark:text-white">“{appliedSearch}”</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchText("");
                    setAppliedSearch("");
                  }}
                  className="font-semibold text-[#D95700] hover:underline"
                >
                  Clear search
                </button>
              </div>
            )}

            {visibleProducts.length ? (
              <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {visibleProducts.map((product) => {
                  const image = productImages[product.id];
                  const bulkPrice = product.usd * 0.852;
                  return (
                    <article
                      key={product.id}
                      className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10 dark:border-slate-800 dark:bg-slate-900 dark:hover:shadow-black/30"
                    >
                      <div className="relative aspect-[1.72/1] overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img
                          src={image.src}
                          alt={image.alt}
                          loading="lazy"
                          className="size-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent" />
                        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1.5 text-[10px] font-bold text-slate-700 shadow-sm backdrop-blur">
                          <BadgeCheck aria-hidden="true" className="size-3.5 text-emerald-600" />{" "}
                          SpecProof™ verified
                        </span>
                        <span className="absolute bottom-3 left-3 rounded-md bg-slate-950/75 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur">
                          {image.label}
                        </span>
                        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-md bg-white/95 px-2 py-1 text-[10px] font-bold text-slate-700">
                          <Star
                            aria-hidden="true"
                            className="size-3 fill-amber-400 text-amber-400"
                          />{" "}
                          4.9
                        </span>
                      </div>
                      <div className="p-4 sm:p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-[0.13em] text-slate-400">
                              {product.category}
                            </span>
                            <h3 className="mt-1 text-base font-bold leading-snug text-slate-900 dark:text-white">
                              {product.name}
                            </h3>
                          </div>
                          <span className="mt-1 inline-flex shrink-0 items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                            <Check aria-hidden="true" className="size-3" /> Verified
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                          {product.options[0]?.label} <span className="px-1 text-slate-300">·</span>{" "}
                          MOQ {product.moq} pcs <span className="px-1 text-slate-300">·</span> FOB
                          Sialkot
                        </p>

                        <div className="mt-4 rounded-lg bg-slate-50 px-3.5 py-3 dark:bg-slate-800/80">
                          <div className="flex items-baseline justify-between gap-2">
                            <div>
                              <span className="text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
                                {formatPrice(product.usd, currency)}
                              </span>
                              <span className="ml-1.5 text-[10px] text-slate-500">/ pc</span>
                            </div>
                            <span className="text-[10px] font-semibold text-slate-500">
                              {product.moq}–499 pcs
                            </span>
                          </div>
                          <div className="mt-1 flex items-baseline justify-between gap-2">
                            <div>
                              <span className="text-sm font-bold tabular-nums text-[#D95700]">
                                {formatPrice(bulkPrice, currency)}
                              </span>
                              <span className="ml-1.5 text-[10px] text-slate-500">/ pc</span>
                            </div>
                            <span className="text-[10px] font-semibold text-slate-500">
                              {image.tier}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                          {productTrust.map((detail) => (
                            <span
                              key={detail}
                              className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 dark:text-slate-400"
                            >
                              <Check
                                aria-hidden="true"
                                className="size-3 text-emerald-600 dark:text-emerald-400"
                              />
                              {detail}
                            </span>
                          ))}
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-2">
                          <Link
                            to="/buyer"
                            className="inline-flex items-center justify-center rounded-lg border border-slate-300 px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-slate-500 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-500"
                          >
                            Get Sample
                          </Link>
                          <Link
                            to="/buyer"
                            className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#FF6A00] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-orange-500"
                          >
                            Contact Supplier <ArrowRight aria-hidden="true" className="size-3.5" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
                <Search aria-hidden="true" className="mx-auto size-8 text-slate-400" />
                <h3 className="mt-3 font-bold text-slate-900 dark:text-white">
                  No matching products yet
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Try another search or browse all verified products.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCategory("All Categories");
                    setSearchText("");
                    setAppliedSearch("");
                  }}
                  className="mt-4 text-sm font-bold text-[#D95700] hover:underline"
                >
                  View all products
                </button>
              </div>
            )}
          </div>
        </section>

        <section
          id="assurance"
          className="border-y border-blue-100 bg-white py-10 dark:border-slate-800 dark:bg-slate-900 sm:py-12"
        >
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
            <div className="mb-7 text-center">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#D95700]">
                Confidence in every order
              </span>
              <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                Trade Assurance &amp; SpecProof Guarantee
              </h2>
            </div>
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "Verified factories",
                  text: "Factory identity and capabilities reviewed before they join.",
                  icon: BadgeCheck,
                  color:
                    "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400",
                },
                {
                  title: "SpecProof™ quality",
                  text: "GSM readings, measurements and production photos, batch by batch.",
                  icon: PackageCheck,
                  color: "text-blue-600 bg-blue-50 dark:bg-blue-950/50 dark:text-blue-400",
                },
                {
                  title: "Protected transactions",
                  text: "Clear milestones and payment protection keep both sides aligned.",
                  icon: ShieldCheck,
                  color: "text-orange-600 bg-orange-50 dark:bg-orange-950/50 dark:text-orange-400",
                },
                {
                  title: "Export-ready delivery",
                  text: "Sample and freight options built around your buying timeline.",
                  icon: Truck,
                  color: "text-violet-600 bg-violet-50 dark:bg-violet-950/50 dark:text-violet-400",
                },
              ].map(({ title, text, icon: Icon, color }) => (
                <div key={title} className="flex gap-3.5">
                  <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${color}`}>
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
                    <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      {text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#0F172A] text-slate-300">
        <div className="mx-auto max-w-[1440px] px-4 pb-7 pt-11 sm:px-6">
          <div className="grid gap-9 border-b border-white/10 pb-9 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <div className="max-w-sm">
              <Link to="/" className="inline-flex items-center gap-2.5" aria-label="KitFlow home">
                <span className="grid size-9 place-items-center rounded-lg bg-[#FF6A00] text-lg font-black text-white">
                  K
                </span>
                <span className="text-lg font-extrabold text-white">
                  KitFlow<span className="text-[#FF6A00]">.</span>
                </span>
              </Link>
              <p className="mt-4 text-sm leading-6 text-slate-400">
                The trusted global gateway to Sialkot manufacturing. Better sourcing starts with
                verified makers and transparent proof.
              </p>
              <div className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-slate-400">
                <Globe2 aria-hidden="true" className="size-4 text-orange-400" /> Sialkot, Pakistan ·
                Serving buyers worldwide
              </div>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-white">
                Source products
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-400">
                <li>
                  <a href="#products" className="hover:text-white">
                    Sportswear &amp; teamwear
                  </a>
                </li>
                <li>
                  <a href="#products" className="hover:text-white">
                    Leather goods
                  </a>
                </li>
                <li>
                  <a href="#products" className="hover:text-white">
                    Combat gear
                  </a>
                </li>
                <li>
                  <a href="#products" className="hover:text-white">
                    Custom OEM production
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-white">
                Trade with confidence
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-400">
                <li>
                  <a href="#assurance" className="hover:text-white">
                    SpecProof™ quality checks
                  </a>
                </li>
                <li>
                  <a href="#assurance" className="hover:text-white">
                    Buyer protection
                  </a>
                </li>
                <li>
                  <Link to="/buyer" className="hover:text-white">
                    Request a quote
                  </Link>
                </li>
                <li>
                  <Link to="/buyer" className="hover:text-white">
                    Sample ordering
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-white">
                Join the marketplace
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-400">
                <li>
                  <Link to="/exporter" className="hover:text-white">
                    For exporters
                  </Link>
                </li>
                <li>
                  <Link to="/maker" className="hover:text-white">
                    For local makers
                  </Link>
                </li>
                <li>
                  <Link to="/buyer" className="hover:text-white">
                    For global buyers
                  </Link>
                </li>
                <li>
                  <span className="inline-flex items-center gap-2">
                    <Headphones aria-hidden="true" className="size-4 text-orange-400" /> Here to
                    help you trade
                  </span>
                </li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col gap-3 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <span>© 2026 KitFlow / SpecProof · Sialkot, Pakistan</span>
            <div className="flex items-center gap-4">
              <span>Built for better global trade</span>
              <Link to="/admin" className="hover:text-slate-300">
                Super Admin
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

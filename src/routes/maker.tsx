import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Camera, Factory, PackageCheck, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { CameraProof } from "@/components/camera-proof";
import { PortalActionToolbar } from "@/components/portal-action-toolbar";
import { MetricCard, PortalHeader, SpecProofBadge } from "@/components/portal-ui";
import { UrduTranslator } from "@/components/urdu-translator";
import { MakerSheetViews, type MakerSheetSpec } from "@/components/product-customizer";
import { GARMENT_VIEWS, type GarmentView } from "@/lib/garment-views";
import type { TechPackDetails } from "@/lib/tech-pack-pdf";
import { acceptJob, completeJob, setMachinesFree } from "@/lib/kitflow.functions";
import { makerPortalQuery } from "@/lib/kitflow-queries";

export const Route = createFileRoute("/maker")({
  head: () => ({
    meta: [
      { title: "Karigar Portal — KitFlow" },
      { name: "description", content: "Mobile job sheets for Sialkot makers." },
      { property: "og:title", content: "Karigar Portal — KitFlow" },
      { property: "og:description", content: "Urdu job sheets and live proof for local makers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>) =>
    typeof search["makerSheet"] === "string" ? { makerSheet: search["makerSheet"] } : {},
  loader: ({ context }) => context.queryClient.ensureQueryData(makerPortalQuery()),
  component: Maker,
  errorComponent: MakerError,
  notFoundComponent: () => <p className="p-8">Not found.</p>,
});

function MakerError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <PortalHeader badge="Karigar Production Floor" />
      <div className="p-8 text-center">
        <p>Couldn't load your jobs.</p>
        <Button
          className="mt-3"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
        >
          Try again
        </Button>
      </div>
    </div>
  );
}

function Maker() {
  const { makerSheet } = Route.useSearch();
  const { data } = useSuspenseQuery(makerPortalQuery());
  const qc = useQueryClient();
  const setFreeFn = useServerFn(setMachinesFree);
  const acceptFn = useServerFn(acceptJob);
  const completeFn = useServerFn(completeJob);
  const refresh = () => qc.invalidateQueries({ queryKey: ["maker-portal"] });
  const toggle = useMutation({
    mutationFn: setFreeFn,
    onSettled: refresh,
    onError: () => toast.error("Couldn't save. Try again."),
  });
  const accept = useMutation({
    mutationFn: acceptFn,
    onSuccess: () => toast.success("Job accepted · کام قبول"),
    onSettled: refresh,
    onError: () => toast.error("Couldn't accept. Try again."),
  });
  const complete = useMutation({
    mutationFn: completeFn,
    onSuccess: () => toast.success("Batch completed · بیچ مکمل"),
    onSettled: refresh,
    onError: (error) => toast.error(error.message || "Couldn't complete the batch. Try again."),
  });
  const [pendingFree, setPendingFree] = useState<boolean | null>(null);
  const [cam, setCam] = useState<string | null>(null);
  const [incomingSheet, setIncomingSheet] = useState<MakerSheetSpec | null>(null);
  useEffect(() => {
    if (!makerSheet) return;
    try {
      const payload = makerSheet.startsWith("kitflow-maker-sheet:")
        ? window.sessionStorage.getItem(makerSheet)
        : makerSheet;
      if (makerSheet.startsWith("kitflow-maker-sheet:"))
        window.sessionStorage.removeItem(makerSheet);
      if (!payload) {
        toast.error("The incoming maker sheet could not be found in this browser session.");
        return;
      }
      const candidate = normalizeMakerSheet(JSON.parse(payload));
      if (candidate) setIncomingSheet(candidate);
      else toast.error("The incoming maker sheet could not be read.");
    } catch (error) {
      console.error("Could not parse incoming maker sheet", error);
      toast.error("The incoming maker sheet could not be read.");
    }
  }, [makerSheet]);
  const free = toggle.isPending && pendingFree !== null ? pendingFree : data.maker.machines_free;
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <PortalHeader badge="Karigar Production Floor" />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
        <PortalActionToolbar
          actions={[
            {
              label: "Review job sheets",
              icon: PackageCheck,
              onClick: () =>
                document.getElementById("maker-jobs")?.scrollIntoView({ behavior: "smooth" }),
            },
            {
              label: "Update machine availability",
              icon: Factory,
              onClick: () =>
                document
                  .getElementById("machine-availability")
                  ?.scrollIntoView({ behavior: "smooth" }),
            },
            {
              label: "Speak Urdu",
              icon: ShieldCheck,
              onClick: () =>
                document.getElementById("urdu-translator")?.scrollIntoView({ behavior: "smooth" }),
            },
          ]}
        />
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF6A00]">
              Door C · Maker workspace
            </p>
            <h1 className="mt-1 flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">
              <Factory className="size-5 text-[#FF6A00]" />
              {data.maker.name}
            </h1>
            <p className="font-urdu text-sm text-slate-500 dark:text-slate-400" dir="rtl">
              اگوکی روڈ، سیالکوٹ
            </p>
          </div>
          <SpecProofBadge>Verified franking · {data.maker.franking_score}/100</SpecProofBadge>
        </div>
        <div className="mt-5">
          <UrduTranslator />
        </div>
        {incomingSheet && (
          <section
            className="mt-5 rounded-xl border-2 border-[#FF6A00] bg-white p-5 shadow-sm dark:bg-slate-900"
            aria-label="Incoming custom maker sheet"
          >
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF6A00]">
              New custom sample · Door A/B handoff
            </p>
            <h2 className="mt-1 text-lg font-extrabold">
              {incomingSheet.product} · {incomingSheet.sku}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Brand: {incomingSheet.brand || "Unbranded sample"} · {incomingSheet.material} ·{" "}
              {incomingSheet.gsm}
            </p>
            <p className="mt-2 text-sm">
              Logo:{" "}
              {incomingSheet.addLogo
                ? `${incomingSheet.logoPlacement} · X ${incomingSheet.logoPositionX.toFixed(2)} / Y ${incomingSheet.logoPositionY.toFixed(2)} · ${incomingSheet.logoSurface}${incomingSheet.logoDataUrl ? ` · uploaded (${incomingSheet.logoSize}px)` : ""}`
                : "not requested"}{" "}
              · Stitching: {incomingSheet.stitching}
            </p>
            <p className="mt-1 text-sm">
              Body / trim / accent: {incomingSheet.primary.pantone} / {incomingSheet.trim.pantone} /{" "}
              {incomingSheet.accent.pantone}
            </p>
            <p className="mt-1 text-sm">
              Sleeves:{" "}
              {incomingSheet.customizeSleeves
                ? `${incomingSheet.sleeveStyle} · ${incomingSheet.sleeveColor.hex}`
                : "standard"}{" "}
              · collar/cuff {incomingSheet.cuffColor.hex}
            </p>
            <p className="mt-1 text-sm">
              Panels:{" "}
              {incomingSheet.addPanels
                ? `${incomingSheet.panelStyle} (${incomingSheet.panelColor.hex})`
                : "off"}{" "}
              · stripes:{" "}
              {incomingSheet.addStripes
                ? `${incomingSheet.stripeStyle} (${incomingSheet.stripeColor.hex}, ${incomingSheet.stripeWidth === 3 ? "Thin Piping" : "Bold Stripe"})`
                : "off"}
            </p>
            <p className="mt-1 text-sm">
              Back print:{" "}
              {incomingSheet.addBackPrint
                ? `${incomingSheet.backName || "—"} / ${incomingSheet.backNumber || "—"}`
                : "not requested"}{" "}
              · 2D views: {incomingSheet.viewSpecs.join(" & ")} · preview: {incomingSheet.view}
            </p>
            {incomingSheet.addLogo && incomingSheet.logoDataUrl && (
              <img
                src={incomingSheet.logoDataUrl}
                alt="Uploaded logo artwork in maker sheet"
                className="mt-3 h-16 max-w-36 object-contain"
              />
            )}
            <p className="mt-1 text-sm">
              Sample sizes S–XXL: {Object.values(incomingSheet.sizeBreakdown).join(" / ")} · Labor
              estimate: PKR {incomingSheet.laborPkr.toLocaleString()} / pc
            </p>
            <h3 className="mt-4 font-bold">Customized garment views · mockup placements</h3>
            <MakerSheetViews sheet={incomingSheet} />
            {incomingSheet.techPack && (
              <section className="mt-4 rounded-lg border border-orange-200 bg-orange-50/60 p-4 dark:border-orange-950 dark:bg-orange-950/20">
                <h3 className="font-bold">Tech Pack PDF · factory specifications</h3>
                <p className="font-urdu text-lg leading-loose" dir="rtl" lang="ur-PK">
                  ٹیک پیک پی ڈی ایف · کارخانے کی ہدایات
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Source: {incomingSheet.techPack.sourceFile}
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <p className="text-sm">
                    <strong>Garment type · لباس کی قسم:</strong>{" "}
                    {incomingSheet.techPack.garmentType ?? incomingSheet.product}
                  </p>
                  <p className="text-sm">
                    <strong>Fabric · کپڑا:</strong>{" "}
                    {incomingSheet.techPack.fabric ?? incomingSheet.material}
                  </p>
                  <p className="text-sm">
                    <strong>Weight · وزن:</strong> {incomingSheet.techPack.gsm ?? incomingSheet.gsm}{" "}
                    · گرام فی مربع میٹر
                  </p>
                  <p className="text-sm">
                    <strong>Colors / Pantone · رنگ / پینٹون:</strong>{" "}
                    {incomingSheet.techPack.colors.join(" · ") || "Not specified"}
                  </p>
                  <p className="text-sm">
                    <strong>Size quantities · سائز کے مطابق مقدار:</strong>{" "}
                    {Object.entries(incomingSheet.techPack.sizeBreakdown)
                      .map(([size, quantity]) => `${size}: ${quantity}`)
                      .join(" · ") || "Use sample run breakdown"}
                  </p>
                  <p className="text-sm">
                    <strong>Placement · پرنٹ / کڑھائی کی جگہ:</strong>{" "}
                    {incomingSheet.techPack.placements.join(" · ") || "Not specified"}
                  </p>
                  <p className="text-sm sm:col-span-2">
                    <strong>Factory notes · تیاری اور سلائی کی ہدایات:</strong>{" "}
                    {incomingSheet.techPack.instructions.join(" · ") || "See extracted source text"}
                  </p>
                  <p className="text-sm sm:col-span-2">
                    <strong>Measurements · لباس کی پیمائش:</strong>{" "}
                    {incomingSheet.techPack.measurements.join(" · ") ||
                      "Not supplied in source PDF"}
                  </p>
                </div>
                <p className="mt-3 font-urdu text-sm leading-loose" dir="rtl" lang="ur-PK">
                  اصل ٹیک پیک کے مطابق کپڑا، رنگ، سائز اور سلائی کی تفصیلات پوری کریں۔ کسی ابہام کی
                  صورت میں پیداوار سے پہلے تصدیق کریں۔
                </p>
                <details className="mt-3">
                  <summary className="cursor-pointer text-xs font-semibold">
                    Extracted PDF text · اصل PDF متن
                  </summary>
                  <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap rounded bg-white p-3 text-xs dark:bg-slate-900">
                    {incomingSheet.techPack.rawText}
                  </pre>
                </details>
              </section>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              Handoff preview only. Assigning this as a production job requires exporter review and
              factory confirmation.
            </p>
          </section>
        )}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <MetricCard
            title="Incoming Job Sheets"
            value={`${data.jobs.length}`}
            trend="Live queue"
            detail="Assigned by exporters"
            icon={PackageCheck}
          />
          <MetricCard
            title="Daily Capacity"
            value={`${data.maker.capacity_per_day}`}
            trend={free ? "Machines available" : "Machines busy"}
            detail="Pieces per day"
            icon={Factory}
          />
          <MetricCard
            title="Franking Score"
            value={`${data.maker.franking_score}/100`}
            trend="Verified"
            detail="Production trust score"
            icon={ShieldCheck}
          />
        </div>
        <label
          id="machine-availability"
          className={`mt-5 flex cursor-pointer items-center justify-between rounded-2xl border p-5 transition ${free ? "border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-100" : "border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"}`}
        >
          <div>
            <p className="text-lg font-bold">{free ? "Machines Free Today" : "Machines Busy"}</p>
            <p className="text-sm opacity-90">Capacity: {data.maker.capacity_per_day} pcs/day</p>
            <p className="font-urdu text-sm" dir="rtl">
              {free ? "آج مشینیں فارغ ہیں" : "آج مشینیں مصروف ہیں"}
            </p>
          </div>
          <Switch
            checked={free}
            onCheckedChange={(v) => {
              setPendingFree(v);
              toggle.mutate({ data: { free: v } });
            }}
            aria-label="Machines free today"
            className="scale-150"
          />
        </label>
        <div id="maker-jobs" className="mt-7 flex scroll-mt-24 items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-slate-950 dark:text-white">
            Incoming job sheets · <span className="font-urdu">نئے کام</span>
          </h2>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {data.jobs.length} open assignments
          </span>
        </div>
        <div className="mt-3 grid gap-4 lg:grid-cols-2">
          {data.jobs.map((j) => {
            const accepted = j.status === "accepted";
            const completed = j.status === "completed";
            const orderCode = j.order_code ?? j.code;
            return (
              <div
                key={j.id}
                className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-[#FF6A00] to-emerald-400" />
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    #{j.code} · {j.from_company}
                  </span>
                  <Badge
                    className={
                      completed
                        ? "border-0 bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                        : accepted
                          ? "border-0 bg-orange-50 text-orange-800 dark:bg-orange-950 dark:text-orange-300"
                          : ""
                    }
                  >
                    {completed ? "Batch complete" : accepted ? "In production" : "New assignment"}
                  </Badge>
                </div>
                <div className="mt-3 flex items-start justify-between gap-3">
                  <p className="text-base font-bold text-slate-950 dark:text-white">{j.task_en}</p>
                  <span className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 text-sm font-extrabold text-slate-900 tabular-nums dark:bg-slate-800 dark:text-white">
                    {j.pay}
                  </span>
                </div>
                <p dir="rtl" className="mt-2 font-urdu text-base leading-loose">
                  {j.task_ur}
                </p>
                <p dir="rtl" className="mt-1 font-urdu text-xs text-amber-700 dark:text-amber-300">
                  آخری تاریخ: {j.due_ur}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Button
                    size="lg"
                    className="bg-[#FF6A00] text-white hover:bg-orange-500"
                    disabled={accepted || completed || accept.isPending}
                    onClick={() => accept.mutate({ data: { id: j.id } })}
                  >
                    {accepted || completed ? "✓ Accepted · قبول شدہ" : "قبول · Accept"}
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    disabled={completed}
                    onClick={() => setCam(orderCode)}
                  >
                    <Camera className="mr-1 size-4" />
                    Upload GSM Proof
                  </Button>
                </div>
                {accepted && (
                  <Button
                    size="lg"
                    variant="outline"
                    className="mt-2 w-full border-emerald-300 text-emerald-800 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950"
                    disabled={complete.isPending}
                    onClick={() => complete.mutate({ data: { id: j.id } })}
                  >
                    {complete.isPending ? "Verifying GSM proof…" : "Mark Batch Complete"}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
        <CameraProof
          open={cam !== null}
          onOpenChange={(o) => !o && setCam(null)}
          orderCode={cam ?? "KF-104"}
        />
      </main>
    </div>
  );
}

function normalizeMakerSheet(value: unknown): MakerSheetSpec | null {
  if (typeof value !== "object" || value === null) return null;
  const sheet = value as {
    sku?: unknown;
    garmentId?: unknown;
    product?: unknown;
    brand?: unknown;
    primary?: unknown;
    trim?: unknown;
    accent?: unknown;
    material?: unknown;
    gsm?: unknown;
    stitching?: unknown;
    logoPlacement?: unknown;
    logoDataUrl?: unknown;
    logoSize?: unknown;
    logoPositionX?: unknown;
    logoPositionY?: unknown;
    logoRotation?: unknown;
    logoSurface?: unknown;
    logoPlacements?: unknown;
    customizeSleeves?: unknown;
    sleeveStyle?: unknown;
    sleeveColor?: unknown;
    cuffColor?: unknown;
    addPanels?: unknown;
    panelStyle?: unknown;
    panelColor?: unknown;
    addStripes?: unknown;
    stripeStyle?: unknown;
    stripeColor?: unknown;
    stripeWidth?: unknown;
    addLogo?: unknown;
    addBackPrint?: unknown;
    backName?: unknown;
    backNumber?: unknown;
    view?: unknown;
    viewSpecs?: unknown;
    sizeBreakdown?: unknown;
    fobUsd?: unknown;
    laborPkr?: unknown;
    techPack?: unknown;
  };
  const colorSpec = (color: unknown): color is { hex: string; pantone: string } =>
    typeof color === "object" &&
    color !== null &&
    typeof (color as { hex?: unknown }).hex === "string" &&
    typeof (color as { pantone?: unknown }).pantone === "string";
  const isLogoViewSpec = (
    candidate: unknown,
  ): candidate is MakerSheetSpec["logoPlacements"][GarmentView] =>
    typeof candidate === "object" &&
    candidate !== null &&
    [
      "Left Chest",
      "Center Chest",
      "Sleeve",
      "Back",
      "Left Sleeve",
      "Right Sleeve",
      "Right Side",
      "Left Side",
    ].includes(String((candidate as { placement?: unknown }).placement)) &&
    typeof (candidate as { x?: unknown }).x === "number" &&
    Number.isFinite((candidate as { x: number }).x) &&
    typeof (candidate as { y?: unknown }).y === "number" &&
    Number.isFinite((candidate as { y: number }).y) &&
    typeof (candidate as { size?: unknown }).size === "number" &&
    Number.isFinite((candidate as { size: number }).size) &&
    typeof (candidate as { rotation?: unknown }).rotation === "number" &&
    Number.isFinite((candidate as { rotation: number }).rotation);
  const isTechPackDetails = (candidate: unknown): candidate is TechPackDetails => {
    if (typeof candidate !== "object" || candidate === null) return false;
    const details = candidate as Record<string, unknown>;
    const isStringArray = (value: unknown) =>
      Array.isArray(value) && value.every((item) => typeof item === "string");
    const quantities = details.sizeBreakdown;
    return (
      typeof details.sourceFile === "string" &&
      (typeof details.garmentType === "string" || details.garmentType === null) &&
      (typeof details.fabric === "string" || details.fabric === null) &&
      (typeof details.gsm === "string" || details.gsm === null) &&
      isStringArray(details.colors) &&
      (details.measurements === undefined || isStringArray(details.measurements)) &&
      typeof quantities === "object" &&
      quantities !== null &&
      Object.values(quantities).every(
        (quantity) => typeof quantity === "number" && Number.isSafeInteger(quantity),
      ) &&
      isStringArray(details.placements) &&
      isStringArray(details.instructions) &&
      typeof details.rawText === "string"
    );
  };
  const sizes = sheet.sizeBreakdown;
  if (
    typeof sheet.sku !== "string" ||
    typeof sheet.product !== "string" ||
    typeof sheet.brand !== "string" ||
    !colorSpec(sheet.primary) ||
    !colorSpec(sheet.trim) ||
    !colorSpec(sheet.accent) ||
    typeof sheet.material !== "string" ||
    typeof sheet.gsm !== "string" ||
    typeof sheet.stitching !== "string" ||
    ![
      "Left Chest",
      "Center Chest",
      "Sleeve",
      "Back",
      "Left Sleeve",
      "Right Sleeve",
      "Right Side",
      "Left Side",
      "Back Neck",
    ].includes(String(sheet.logoPlacement)) ||
    typeof sizes !== "object" ||
    sizes === null ||
    !["S", "M", "L", "XL", "XXL"].every((size) =>
      Number.isInteger((sizes as Record<string, unknown>)[size]),
    ) ||
    typeof sheet.fobUsd !== "number" ||
    !Number.isFinite(sheet.fobUsd) ||
    typeof sheet.laborPkr !== "number" ||
    !Number.isFinite(sheet.laborPkr)
  )
    return null;

  const isOneOf = <T extends string>(candidate: unknown, options: readonly T[]): candidate is T =>
    typeof candidate === "string" && options.some((option) => option === candidate);
  const optionalColor = (candidate: unknown, fallback: { hex: string; pantone: string }) =>
    colorSpec(candidate) ? candidate : fallback;
  const logoSurface = isOneOf(sheet.logoSurface, GARMENT_VIEWS)
    ? sheet.logoSurface
    : sheet.logoPlacement === "Back"
      ? "Back"
      : "Front";
  const fallbackLogoPlacements: MakerSheetSpec["logoPlacements"] = {
    Front: { placement: "Left Chest", x: -0.2, y: 0.36, size: 38, rotation: 0 },
    "Right Side": { placement: "Right Side", x: 0, y: 0.12, size: 38, rotation: 0 },
    Back: { placement: "Back", x: 0, y: 0.3, size: 38, rotation: 0 },
    "Left Side": { placement: "Left Side", x: 0, y: 0.12, size: 38, rotation: 0 },
    "Left Sleeve": { placement: "Left Sleeve", x: 0, y: 0.25, size: 38, rotation: 0 },
    "Right Sleeve": { placement: "Right Sleeve", x: 0, y: 0.25, size: 38, rotation: 0 },
  };
  const providedLogoPlacements = sheet.logoPlacements;
  const providedLogoPlacementRecord =
    typeof providedLogoPlacements === "object" && providedLogoPlacements !== null
      ? (providedLogoPlacements as Record<string, unknown>)
      : null;
  const logoPlacements =
    providedLogoPlacementRecord &&
    GARMENT_VIEWS.every((view) => isLogoViewSpec(providedLogoPlacementRecord[view]))
      ? (providedLogoPlacements as MakerSheetSpec["logoPlacements"])
      : {
          ...fallbackLogoPlacements,
          [logoSurface]: {
            ...fallbackLogoPlacements[logoSurface],
            placement:
              sheet.logoPlacement === "Back Neck"
                ? "Back"
                : (sheet.logoPlacement as MakerSheetSpec["logoPlacement"]),
            x:
              typeof sheet.logoPositionX === "number" && Number.isFinite(sheet.logoPositionX)
                ? sheet.logoPositionX
                : 0,
            y:
              typeof sheet.logoPositionY === "number" && Number.isFinite(sheet.logoPositionY)
                ? sheet.logoPositionY
                : 0,
            size:
              typeof sheet.logoSize === "number" && Number.isFinite(sheet.logoSize)
                ? sheet.logoSize
                : 38,
            rotation:
              typeof sheet.logoRotation === "number" && Number.isFinite(sheet.logoRotation)
                ? sheet.logoRotation
                : 0,
          },
        };
  const primary = sheet.primary;
  const trim = sheet.trim;
  const accent = sheet.accent;
  const techPack = isTechPackDetails(sheet.techPack)
    ? { ...sheet.techPack, measurements: sheet.techPack.measurements ?? [] }
    : null;
  return {
    sku: sheet.sku,
    garmentId:
      typeof sheet.garmentId === "string" &&
      ["football", "hoodie", "compression", "track"].includes(sheet.garmentId)
        ? sheet.garmentId
        : /hoodie|sweatshirt/i.test(sheet.product)
          ? "hoodie"
          : /track jacket/i.test(sheet.product)
            ? "track"
            : /compression/i.test(sheet.product)
              ? "compression"
              : "football",
    product: sheet.product,
    brand: sheet.brand,
    primary,
    trim,
    accent,
    material: sheet.material,
    gsm: sheet.gsm,
    stitching: sheet.stitching,
    logoPlacement:
      sheet.logoPlacement === "Back Neck"
        ? "Back"
        : (sheet.logoPlacement as MakerSheetSpec["logoPlacement"]),
    logoDataUrl: typeof sheet.logoDataUrl === "string" ? sheet.logoDataUrl : null,
    logoSize:
      typeof sheet.logoSize === "number" && Number.isFinite(sheet.logoSize) ? sheet.logoSize : 38,
    logoPositionX:
      typeof sheet.logoPositionX === "number" && Number.isFinite(sheet.logoPositionX)
        ? sheet.logoPositionX
        : sheet.logoPlacement === "Left Chest" || sheet.logoPlacement === "Left Sleeve"
          ? -0.2
          : 0,
    logoPositionY:
      typeof sheet.logoPositionY === "number" && Number.isFinite(sheet.logoPositionY)
        ? sheet.logoPositionY
        : 0.36,
    logoRotation:
      typeof sheet.logoRotation === "number" && Number.isFinite(sheet.logoRotation)
        ? sheet.logoRotation
        : 0,
    logoSurface,
    logoPlacements,
    customizeSleeves: typeof sheet.customizeSleeves === "boolean" ? sheet.customizeSleeves : false,
    sleeveStyle: isOneOf(sheet.sleeveStyle, [
      "Short Sleeve",
      "Raglan Sleeve",
      "Long Sleeve",
      "Sleeveless",
    ])
      ? sheet.sleeveStyle
      : "Short Sleeve",
    sleeveColor: optionalColor(sheet.sleeveColor, primary),
    cuffColor: optionalColor(sheet.cuffColor, trim),
    addPanels: typeof sheet.addPanels === "boolean" ? sheet.addPanels : false,
    panelStyle: isOneOf(sheet.panelStyle, [
      "Side Mesh Panels",
      "Shoulder Yoke",
      "Chest Color-Block",
    ])
      ? sheet.panelStyle
      : "Side Mesh Panels",
    panelColor: optionalColor(sheet.panelColor, trim),
    addStripes: typeof sheet.addStripes === "boolean" ? sheet.addStripes : false,
    stripeStyle: isOneOf(sheet.stripeStyle, [
      "Shoulder Piping",
      "Center Racing Stripe",
      "Chest Band",
      "Double Cuff Stripes",
    ])
      ? sheet.stripeStyle
      : "Shoulder Piping",
    stripeColor: optionalColor(sheet.stripeColor, accent),
    stripeWidth:
      typeof sheet.stripeWidth === "number" && Number.isFinite(sheet.stripeWidth)
        ? sheet.stripeWidth
        : 6,
    addLogo: typeof sheet.addLogo === "boolean" ? sheet.addLogo : Boolean(sheet.logoDataUrl),
    addBackPrint:
      typeof sheet.addBackPrint === "boolean"
        ? sheet.addBackPrint
        : Boolean(sheet.backName || sheet.backNumber),
    backName: typeof sheet.backName === "string" ? sheet.backName : "",
    backNumber: typeof sheet.backNumber === "string" ? sheet.backNumber : "",
    view: isOneOf(sheet.view, GARMENT_VIEWS) ? sheet.view : "Front",
    viewSpecs: GARMENT_VIEWS,
    sizeBreakdown: sizes as Record<string, number>,
    fobUsd: sheet.fobUsd,
    laborPkr: sheet.laborPkr,
    techPack,
  };
}

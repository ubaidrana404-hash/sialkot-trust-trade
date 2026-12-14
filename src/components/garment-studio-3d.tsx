import { useRef, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { GARMENT_VIEWS, type GarmentSurface, type GarmentView } from "@/lib/garment-views";
import { GARMENT_ZONES, type GarmentZone } from "@/lib/product-templates";
import { getProductViewLabel, getProductViews } from "@/lib/product-views";

type StudioZone =
  | "Body"
  | "Sleeves"
  | "Left Sleeve"
  | "Right Sleeve"
  | "Panels"
  | "Stripes"
  | "Collar"
  | "Logo"
  | "Back Print";
type Placement =
  | "Left Chest"
  | "Center Chest"
  | "Sleeve"
  | "Back"
  | "Left Sleeve"
  | "Right Sleeve"
  | "Right Side"
  | "Left Side";
type LogoSpec = {
  size: number;
  x: number;
  y: number;
  rotation: number;
};
type StudioProps = {
  garment: { id: string; name: string };
  primary: string;
  trim: string;
  sleeveColor: string;
  cuffColor: string;
  panelColor: string;
  stripeColor: string;
  stripeStyle: string;
  stripeWidth: number;
  sleeveStyle: string;
  panelStyle: string;
  addPanels: boolean;
  addStripes: boolean;
  addLogo: boolean;
  addBackPrint: boolean;
  gsm: string;
  brand: string;
  placement: Placement;
  logoDataUrl: string | null;
  logo: LogoSpec;
  backName: string;
  backNumber: string;
  view: GarmentView;
  activeZone: StudioZone;
  photo: string | null;
  masks: Partial<Record<GarmentZone, string>>;
  onPhotoUpload: (file: File | undefined) => void;
  onMaskUpload: (zone: GarmentZone, file: File | undefined) => void;
  readOnly?: boolean;
  onZoneSelect: (zone: StudioZone) => void;
  onViewChange: (view: GarmentView) => void;
  onLogoPlace: (placement: Placement, x: number, y: number, surface: GarmentSurface) => void;
  onLogoRotate: (rotation: number) => void;
};

const zoneNames: Record<GarmentZone, string> = {
  body: "Body",
  sleeves: "Sleeves",
  collar: "Collar",
  trim: "Trim",
  panels: "Panels",
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function colorForZone(zone: GarmentZone, props: StudioProps) {
  switch (zone) {
    case "body":
      return props.primary;
    case "sleeves":
      return props.sleeveColor;
    case "collar":
      return props.trim;
    case "trim":
      return props.cuffColor;
    case "panels":
      return props.panelColor;
  }
}

function PhotoOverlay({
  zone,
  mask,
  color,
}: {
  zone: GarmentZone;
  mask: string | undefined;
  color: string;
}) {
  if (!mask) return null;
  return (
    <div
      aria-hidden="true"
      data-zone-mask={zone}
      className="pointer-events-none absolute inset-0"
      style={{
        backgroundColor: color,
        mixBlendMode: "multiply",
        maskImage: `url("${mask}")`,
        maskMode: "alpha",
        WebkitMaskImage: `url("${mask}")`,
        WebkitMaskMode: "alpha",
      }}
    />
  );
}

export function GarmentStudio3D(props: StudioProps) {
  const views = getProductViews(props.garment.id);
  const draggingLogo = useRef(false);

  const placeAt = (event: PointerEvent<HTMLDivElement>) => {
    if (props.readOnly || !props.addLogo) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = clamp(((event.clientX - bounds.left) / bounds.width - 0.5) * 2, -1.1, 1.1);
    const y = clamp((0.5 - (event.clientY - bounds.top) / bounds.height) * 2, -0.9, 1.02);
    const side = props.view === "Left Side" || props.view === "Right Side";
    const sleeve = props.view === "Left Sleeve" || props.view === "Right Sleeve";
    const placement: Placement = side
      ? props.view
      : sleeve
        ? props.view
        : props.view === "Back"
          ? "Back"
          : x < -0.57
            ? "Left Sleeve"
            : x > 0.57
              ? "Right Sleeve"
              : x < -0.16
                ? "Left Chest"
                : "Center Chest";
    props.onLogoPlace(placement, x, y, props.view);
    props.onZoneSelect("Logo");
  };
  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (props.readOnly || !props.addLogo) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    draggingLogo.current = true;
  };
  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (draggingLogo.current) placeAt(event);
  };
  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (draggingLogo.current) placeAt(event);
    draggingLogo.current = false;
  };

  const maskUrl = (mask: string) => `url("${mask}")`;
  const bodyMask = props.masks.body;
  const missingMasks = GARMENT_ZONES.filter(
    (zone) => (zone !== "panels" || props.addPanels) && !props.masks[zone],
  );

  return (
    <div className="mx-auto w-full max-w-[520px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
        <span>Product photo · {getProductViewLabel(props.garment.id, props.view)}</span>
        <span>{props.gsm}</span>
      </div>
      <div
        role="group"
        aria-label={`${props.garment.name} ${props.view.toLowerCase()} product photo preview`}
        className={`relative mx-auto aspect-[4/5] w-full overflow-hidden bg-[radial-gradient(ellipse_at_50%_42%,#fff_0%,#f8fafc_55%,#e2e8f0_100%)] ${props.addLogo && !props.readOnly ? "cursor-crosshair touch-none" : ""}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          draggingLogo.current = false;
        }}
      >
        {props.photo ? (
          <>
            <img
              src={props.photo}
              alt={`${props.garment.name} ${props.view.toLowerCase()} reference`}
              className="absolute inset-0 size-full object-contain"
            />
            {GARMENT_ZONES.filter((zone) => zone !== "panels" || props.addPanels).map((zone) => (
              <PhotoOverlay
                key={zone}
                zone={zone}
                mask={props.masks[zone]}
                color={colorForZone(zone, props)}
              />
            ))}
            {props.addStripes && bodyMask && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage:
                    props.stripeStyle === "Center Racing Stripe"
                      ? `linear-gradient(90deg, transparent 0 42%, ${props.stripeColor} 42% 45%, transparent 45% 47%, ${props.stripeColor} 47% 50%, transparent 50%)`
                      : props.stripeStyle === "Chest Band"
                        ? `linear-gradient(180deg, transparent 0 38%, ${props.stripeColor} 38% 46%, transparent 46%)`
                        : props.stripeStyle === "Double Cuff Stripes"
                          ? `repeating-linear-gradient(180deg, transparent 0 86%, ${props.stripeColor} 86% 89%, transparent 89% 92%)`
                          : `linear-gradient(145deg, transparent 0 27%, ${props.stripeColor} 27% 29%, transparent 29% 100%)`,
                  opacity: clamp(props.stripeWidth / 3, 0.6, 1),
                  maskImage: maskUrl(bodyMask),
                  WebkitMaskImage: maskUrl(bodyMask),
                }}
              />
            )}
            {props.addBackPrint && props.view === "Back" && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[24%] -translate-x-1/2 text-center font-black text-white [text-shadow:0_1px_4px_#0f172a]"
              >
                <p className="max-w-40 truncate text-xs">{props.backName.toUpperCase()}</p>
                <p className="text-6xl leading-none">{props.backNumber}</p>
              </div>
            )}
            {props.addLogo && props.logoDataUrl && (
              <img
                src={props.logoDataUrl}
                alt="Placed logo"
                className="pointer-events-none absolute max-h-24 max-w-24 object-contain"
                style={{
                  left: `${50 + props.logo.x * 32}%`,
                  top: `${50 - props.logo.y * 30}%`,
                  width: `${clamp(props.logo.size * 2, 24, 160)}px`,
                  transform: `translate(-50%, -50%) rotate(${props.logo.rotation}deg)`,
                }}
              />
            )}
            {props.addLogo && !props.logoDataUrl && props.brand && (
              <span
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-center text-xs font-black text-white [text-shadow:0_1px_4px_#0f172a]"
                style={{
                  left: `${50 + props.logo.x * 32}%`,
                  top: `${50 - props.logo.y * 30}%`,
                  transform: `translate(-50%, -50%) rotate(${props.logo.rotation}deg)`,
                }}
              >
                {props.brand.slice(0, 16).toUpperCase()}
              </span>
            )}
          </>
        ) : (
          <div className="absolute inset-0 grid place-items-center p-8 text-center">
            <div className="max-w-xs rounded-xl border border-dashed border-slate-400/70 bg-white/80 p-5 shadow-sm">
              <p className="font-bold text-slate-800">Studio photo needed</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Upload a clean product photo for this view. Color zones activate when you add
                aligned transparent masks below.
              </p>
            </div>
          </div>
        )}
      </div>
      {!props.readOnly && (
        <>
          <div
            className="grid grid-cols-2 gap-1 border-t border-slate-100 p-2 sm:grid-cols-3"
            role="group"
            aria-label="Garment view"
          >
            {views.map((view) => (
              <Button
                key={view}
                type="button"
                size="sm"
                variant={props.view === view ? "default" : "outline"}
                aria-pressed={props.view === view}
                onClick={() => props.onViewChange(view)}
              >
                {getProductViewLabel(props.garment.id, view)}
              </Button>
            ))}
          </div>
          <div className="grid gap-3 border-t border-slate-100 p-3">
            <label className="block text-xs font-semibold text-slate-700">
              Upload {props.view} product photo
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                aria-label={`Upload ${props.view} product photo`}
                className="mt-1 block w-full text-xs"
                onChange={(event) => props.onPhotoUpload(event.currentTarget.files?.[0])}
              />
            </label>
            {props.photo && (
              <div className="grid grid-cols-2 gap-2">
                {GARMENT_ZONES.map((zone) => (
                  <label key={zone} className="block text-[11px] font-medium text-slate-600">
                    {zoneNames[zone]} alpha mask
                    <input
                      type="file"
                      accept="image/png"
                      aria-label={`Upload ${zoneNames[zone]} mask`}
                      className="mt-1 block w-full text-[10px]"
                      onChange={(event) => props.onMaskUpload(zone, event.currentTarget.files?.[0])}
                    />
                  </label>
                ))}
              </div>
            )}
            <p className="text-[10px] leading-relaxed text-slate-500">
              Upload transparent PNG masks aligned to the displayed 4:5 photo canvas; opaque pixels
              define editable zones. Only this view is rendered.
            </p>
            {missingMasks.length > 0 && (
              <p className="text-[10px] font-medium text-amber-700">
                Tint unavailable until masks are uploaded: {missingMasks.join(", ")}.
              </p>
            )}
            {props.addLogo && (
              <label className="block text-[11px] font-semibold text-slate-600">
                Logo rotation · {props.logo.rotation}°
                <input
                  type="range"
                  aria-label="Logo rotation"
                  min="-180"
                  max="180"
                  value={props.logo.rotation}
                  className="mt-1 block w-full accent-[#FF6A00]"
                  onChange={(event) => props.onLogoRotate(Number(event.currentTarget.value))}
                />
              </label>
            )}
          </div>
        </>
      )}
      {props.readOnly && props.photo && (
        <p className="border-t border-slate-100 px-3 py-2 text-center text-[10px] text-slate-500">
          Photo reference · {GARMENT_VIEWS.includes(props.view) ? props.view : "Product"}
        </p>
      )}
    </div>
  );
}

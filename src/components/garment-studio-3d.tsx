import { useEffect, useRef, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import type { GarmentSurface, GarmentView } from "@/lib/garment-views";
import { getProductViewLabel, getProductViews } from "@/lib/product-views";
import { generateStudioProductImage } from "@/lib/studio-product-image";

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
type Placement = "Left Chest" | "Center Chest" | "Sleeve" | "Back" | "Left Sleeve" | "Right Sleeve";
type LogoSpec = { size: number; x: number; y: number; rotation: number };
type StudioProps = {
  garment: { id: string; name: string };
  visualGarmentId?: string;
  primary: string;
  trim: string;
  sleeveColor: string;
  cuffColor: string;
  panelColor: string;
  stripeColor: string;
  stripeStyle: string;
  stripeWidth: number;
  sleeveLength: "Half Sleeve" | "Full Sleeve" | "Sleeveless";
  sleeveStyle: string;
  cuffStyle: "Ribbed Knit Cuff" | "Clean Hemmed Cuff";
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
  readOnly?: boolean;
  onZoneSelect: (zone: StudioZone) => void;
  onViewChange: (view: GarmentView) => void;
  onLogoPlace: (placement: Placement, x: number, y: number, surface: GarmentSurface) => void;
  onLogoRotate: (rotation: number) => void;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function GarmentStudio3D(props: StudioProps) {
  const views = getProductViews(props.garment.id);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const draggingLogo = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const imageOptions = {
      garmentId: props.visualGarmentId ?? props.garment.id,
      primary: props.primary,
      trim: props.trim,
      sleeveColor: props.sleeveColor,
      cuffColor: props.cuffColor,
      panelColor: props.panelColor,
      stripeColor: props.stripeColor,
      stripeStyle: props.stripeStyle,
      addPanels: props.addPanels,
      panelStyle: props.panelStyle,
      addStripes: props.addStripes,
      sleeveLength: props.sleeveLength,
      sleeveStyle: props.sleeveStyle as
        "Set-In Sleeve (Standard)" | "Raglan Sleeve" | "Drop-Shoulder / Oversized",
      cuffStyle: props.cuffStyle,
      view: props.view,
      brand: props.addLogo ? props.brand : undefined,
      logoPosition: props.logo,
      addBackPrint: props.addBackPrint,
      backName: props.backName,
      backNumber: props.backNumber,
    } as const;
    generateStudioProductImage(canvas, imageOptions);
    if (!props.addLogo || !props.logoDataUrl) return;
    const logoImage = new Image();
    logoImage.onload = () => generateStudioProductImage(canvas, { ...imageOptions, logoImage });
    logoImage.src = props.logoDataUrl;
    return () => {
      logoImage.onload = null;
    };
  }, [props]);

  const placeAt = (event: PointerEvent<HTMLDivElement>) => {
    if (props.readOnly || !props.addLogo) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = clamp(((event.clientX - bounds.left) / bounds.width - 0.5) * 2, -1.1, 1.1);
    const y = clamp((0.5 - (event.clientY - bounds.top) / bounds.height) * 2, -0.9, 1.02);
    const sleeve = props.view === "Left Sleeve" || props.view === "Right Sleeve";
    const placement: Placement = sleeve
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

  return (
    <div className="mx-auto w-full max-w-[520px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
        <span>Studio visual · {getProductViewLabel(props.garment.id, props.view)}</span>
        <span>{props.gsm}</span>
      </div>
      <div
        role="group"
        aria-label={`${props.garment.name} ${props.view.toLowerCase()} studio preview`}
        className={`relative mx-auto aspect-[4/5] w-full overflow-hidden bg-slate-100 ${props.addLogo && !props.readOnly ? "cursor-crosshair touch-none" : ""}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          draggingLogo.current = false;
        }}
      >
        <canvas
          ref={canvasRef}
          width={600}
          height={750}
          role="img"
          aria-label={`${props.garment.name} ${props.view.toLowerCase()} studio-rendered product`}
          className="absolute inset-0 size-full"
        />
      </div>
      {!props.readOnly && (
        <>
          <div
            className="grid grid-cols-2 gap-1 border-t border-slate-100 p-2"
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
          {props.addLogo && (
            <label className="block border-t border-slate-100 p-3 text-[11px] font-semibold text-slate-600">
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
        </>
      )}
    </div>
  );
}

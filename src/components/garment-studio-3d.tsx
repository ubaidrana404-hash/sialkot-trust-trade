import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  GARMENT_VIEW_ANGLES,
  closestGarmentView,
  normalizeGarmentAngle,
  type GarmentSurface,
  type GarmentView,
} from "@/lib/garment-views";
import { GarmentProductSvg } from "@/components/garment-product-svg";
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
type StudioProps = {
  garment: { id: string; name: string };
  primary: string;
  trim: string;
  sleeveColor: string;
  cuffColor: string;
  panelColor: string;
  stripeColor: string;
  sleeveStyle: string;
  panelStyle: string;
  stripeStyle: string;
  stripeWidth: number;
  addPanels: boolean;
  addStripes: boolean;
  addLogo: boolean;
  addBackPrint: boolean;
  gsm: string;
  brand: string;
  placement: Placement;
  logoDataUrl: string | null;
  logoSize: number;
  logoPositionX: number;
  logoPositionY: number;
  logoRotation: number;
  logoSurface: GarmentSurface;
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

const WIDTH = 560;
const HEIGHT = 620;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function GarmentStudio3D(props: StudioProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const startRef = useRef<{ x: number; angle: number } | null>(null);
  const [angle, setAngle] = useState(() => GARMENT_VIEW_ANGLES[props.view]);
  const selectedView = closestGarmentView(angle);
  const views = getProductViews(props.garment.id);
  const visibleView = views.includes(selectedView) ? selectedView : "Front";
  const sideView = visibleView === "Left Side" || visibleView === "Right Side";
  const normalizedAngle = normalizeGarmentAngle(angle);

  useEffect(() => {
    if (props.view !== selectedView) setAngle(GARMENT_VIEW_ANGLES[props.view]);
  }, [props.view, selectedView]);

  const selectView = (view: GarmentView) => {
    setAngle(GARMENT_VIEW_ANGLES[view]);
    props.onViewChange(view);
  };
  const pointFromPointer = (clientX: number, clientY: number) => {
    const bounds = svgRef.current?.getBoundingClientRect();
    if (!bounds?.width || !bounds.height) return null;
    const px = ((clientX - bounds.left) * WIDTH) / bounds.width;
    const py = ((clientY - bounds.top) * HEIGHT) / bounds.height;
    return {
      x: clamp((px - WIDTH / 2) / 130, -1.1, 1.1),
      y: clamp((300 - py) / 190, -0.9, 1.02),
    };
  };
  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (props.readOnly) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    startRef.current = { x: event.clientX, angle };
  };
  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (props.readOnly || !startRef.current) return;
    const width = svgRef.current?.clientWidth || WIDTH;
    const next =
      (((startRef.current.angle + ((event.clientX - startRef.current.x) / width) * 360) % 360) +
        360) %
      360;
    setAngle(next);
    props.onViewChange(closestGarmentView(next));
  };
  const handlePointerUp = (event: PointerEvent<SVGSVGElement>) => {
    if (props.readOnly) return;
    const start = startRef.current;
    startRef.current = null;
    if (!start || Math.abs(event.clientX - start.x) > 4) return;
    const point = pointFromPointer(event.clientX, event.clientY);
    if (!point) return;
    if (props.addLogo) {
      const placement: Placement = sideView
        ? visibleView
        : visibleView === "Left Sleeve" || visibleView === "Right Sleeve"
          ? visibleView
          : point.x < -0.57
            ? "Left Sleeve"
            : point.x > 0.57
              ? "Right Sleeve"
              : visibleView === "Back"
                ? "Back"
                : point.x < -0.16
                  ? "Left Chest"
                  : "Center Chest";
      props.onLogoPlace(placement, point.x, point.y, visibleView);
      props.onZoneSelect("Logo");
    } else {
      props.onZoneSelect(
        visibleView === "Left Sleeve" || visibleView === "Right Sleeve"
          ? visibleView
          : point.y > 0.68
            ? "Collar"
            : Math.abs(point.x) > 0.4
              ? point.x < 0
                ? "Left Sleeve"
                : "Right Sleeve"
              : "Body",
      );
    }
  };

  return (
    <div className="mx-auto w-full max-w-[520px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
        <span>Garment Studio · {visibleView}</span>
        <span>{props.gsm}</span>
      </div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`${props.garment.name} ${visibleView.toLowerCase()} technical flat. ${sideView ? "Side panel logo zone. " : ""}Drag to rotate; tap a garment zone to select or place a logo.`}
        className={`block h-auto w-full ${props.readOnly ? "" : "touch-none cursor-grab active:cursor-grabbing"}`}
        style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          startRef.current = null;
        }}
      >
        <GarmentProductSvg
          id={`mockup-${props.garment.id}`}
          productId={props.garment.id}
          view={visibleView}
          primary={props.primary}
          trim={props.trim}
          sleeveColor={props.sleeveColor}
          cuffColor={props.cuffColor}
          panelColor={props.panelColor}
          stripeColor={props.stripeColor}
          stripeWidth={props.stripeWidth}
          addPanels={props.addPanels}
          addStripes={props.addStripes}
          addLogo={props.addLogo}
          addBackPrint={props.addBackPrint}
          brand={props.brand}
          logoDataUrl={props.logoDataUrl}
          logoSize={props.logoSize}
          logoPositionX={props.logoPositionX}
          logoPositionY={props.logoPositionY}
          logoRotation={props.logoRotation}
          logoSurface={props.logoSurface}
          backName={props.backName}
          backNumber={props.backNumber}
          activeZone={props.activeZone}
        />
      </svg>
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
                variant={visibleView === view ? "default" : "outline"}
                aria-pressed={visibleView === view}
                onClick={() => selectView(view)}
              >
                {getProductViewLabel(props.garment.id, view)}
              </Button>
            ))}
          </div>
          <label className="block px-3 pb-2 text-[11px] font-semibold text-slate-500">
            <span className="flex justify-between">
              <span>360° rotation</span>
              <span>{Math.round(normalizedAngle)}°</span>
            </span>
            <input
              aria-label="Garment rotation angle"
              className="mt-1 block w-full accent-[#FF6A00]"
              type="range"
              min="0"
              max="359"
              value={Math.round(normalizedAngle)}
              onChange={(event) => {
                const next = Number(event.target.value);
                setAngle(next);
                props.onViewChange(closestGarmentView(next));
              }}
            />
          </label>
          <p className="pb-2 text-center text-[11px] text-slate-500">
            Drag to rotate · tap a garment zone to select or place a logo
          </p>
        </>
      )}
    </div>
  );
}

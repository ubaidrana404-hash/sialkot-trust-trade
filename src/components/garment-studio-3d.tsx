import { useRef, useState, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  closestGarmentView,
  GARMENT_VIEWS,
  GARMENT_VIEW_ANGLES,
  normalizeGarmentAngle,
  type GarmentSurface,
  type GarmentView,
} from "@/lib/garment-views";

type Surface = GarmentSurface;
type StudioView = GarmentView;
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
  logoSurface: Surface;
  backName: string;
  backNumber: string;
  view: StudioView;
  activeZone: StudioZone;
  onZoneSelect: (zone: StudioZone) => void;
  onViewChange: (view: StudioView) => void;
  onLogoPlace: (placement: Placement, x: number, y: number, surface: Surface) => void;
};

type Gesture = { x: number; y: number; angle: number; moved: boolean; draggingLogo: boolean };
type GarmentPoint = { x: number; y: number; surface: Surface };

const WIDTH = 560;
const HEIGHT = 620;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const bodyPath = (surface: Surface, vNeck: boolean) => {
  const neckline =
    surface === "Back" ? "Q280 151 330 143" : vNeck ? "L280 181 L330 143" : "Q280 187 330 143";
  return `M230 143 ${neckline} L355 155 Q378 163 397 183 L439 237 L402 260 L370 224 L369 452 Q368 476 344 480 L216 480 Q192 476 191 452 L190 224 L158 260 L121 237 L163 183 Q182 163 205 155 Z`;
};
const sleevePanel =
  "M230 146 Q211 152 194 161 L165 183 L124 235 L158 254 L195 221 Q207 181 230 146 Z";
const frontCollar =
  "M230 140 Q247 158 280 158 Q313 158 330 140 L323 150 Q306 168 280 168 Q254 168 237 150 Z";
const backCollar =
  "M230 140 Q247 151 280 151 Q313 151 330 140 L323 149 Q306 158 280 158 Q254 158 237 149 Z";
const sideBodyPath =
  "M226 156 Q243 147 260 148 L299 157 Q318 163 329 184 L350 224 L332 248 L317 228 L324 451 Q323 474 304 480 L253 480 Q232 474 232 451 L237 264 Q215 253 205 235 L210 193 Q214 171 226 156 Z";
const shortSideSleevePath =
  "M251 157 Q231 153 218 168 L187 207 Q180 217 188 229 L211 247 L239 224 L263 174 Z";
const longSideSleevePath =
  "M251 157 Q231 153 218 168 L187 207 Q180 217 188 229 L211 247 L201 421 Q200 433 211 437 L232 441 L239 224 L263 174 Z";
const logoPlacements = [
  "Left Sleeve",
  "Right Sleeve",
  "Left Chest",
  "Center Chest",
  "Back",
] as const;
function isLongSleeve(garmentId: string, sleeveStyle: string) {
  return sleeveStyle === "Long Sleeve" || garmentId === "hoodie" || garmentId === "track";
}

export function GarmentStudio3D(props: StudioProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const gestureRef = useRef<Gesture | null>(null);
  const [angle, setAngle] = useState(() => GARMENT_VIEW_ANGLES[props.view]);
  const selectedView = closestGarmentView(angle);
  const surface: Surface = selectedView === "Back" ? "Back" : "Front";
  const sideView = selectedView === "Left Side" || selectedView === "Right Side";
  const longSleeves = isLongSleeve(props.garment.id, props.sleeveStyle);
  const normalizedAngle = normalizeGarmentAngle(angle);
  const snapAngle = GARMENT_VIEW_ANGLES[selectedView];
  const viewOffset = ((normalizedAngle - snapAngle + 540) % 360) - 180;
  const selectedBodyPath = bodyPath(surface, props.garment.id === "football");
  const logoPoint = {
    x: WIDTH / 2 + props.logoPositionX * 130,
    y: 300 - props.logoPositionY * 190,
  };

  const pointFromPointer = (clientX: number, clientY: number): GarmentPoint | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const bounds = svg.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return null;
    const px = ((clientX - bounds.left) * WIDTH) / bounds.width;
    const py = ((clientY - bounds.top) * HEIGHT) / bounds.height;
    return {
      x: clamp((px - WIDTH / 2) / 130, -1.1, 1.1),
      y: clamp((300 - py) / 190, -0.9, 1.02),
      surface,
    };
  };

  const setAngleFromPointer = (clientX: number, startX: number, startAngle: number) => {
    const width = svgRef.current?.clientWidth || WIDTH;
    const degrees = ((clientX - startX) / width) * 360;
    const nextAngle = (((startAngle + degrees) % 360) + 360) % 360;
    setAngle(nextAngle);
    props.onViewChange(closestGarmentView(nextAngle));
  };

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = pointFromPointer(event.clientX, event.clientY);
    const draggingLogo =
      !sideView &&
      point !== null &&
      props.addLogo &&
      props.logoSurface === surface &&
      Math.hypot(point.x * 130 + WIDTH / 2 - logoPoint.x, 300 - point.y * 190 - logoPoint.y) <
        Math.max(props.logoSize * 0.8, 24);
    gestureRef.current = {
      x: event.clientX,
      y: event.clientY,
      angle,
      moved: false,
      draggingLogo,
    };
  };

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const gesture = gestureRef.current;
    if (!gesture) return;
    if (Math.abs(event.clientX - gesture.x) + Math.abs(event.clientY - gesture.y) > 4)
      gesture.moved = true;
    if (gesture.draggingLogo && props.addLogo) {
      const point = pointFromPointer(event.clientX, event.clientY);
      if (point) props.onLogoPlace(props.placement, point.x, point.y, point.surface);
    } else if (gesture.moved) {
      setAngleFromPointer(event.clientX, gesture.x, gesture.angle);
    }
  };

  const handlePointerUp = (event: PointerEvent<SVGSVGElement>) => {
    const gesture = gestureRef.current;
    if (!gesture) return;
    if (!gesture.moved && !gesture.draggingLogo) {
      const point = pointFromPointer(event.clientX, event.clientY);
      if (point && Math.abs(point.x) < 1.18 && point.y > -0.9 && point.y < 0.88) {
        if (props.addLogo && !sideView) {
          const placement: Placement =
            point.x < -0.57
              ? "Left Sleeve"
              : point.x > 0.57
                ? "Right Sleeve"
                : point.surface === "Back"
                  ? "Back"
                  : point.x < -0.16
                    ? "Left Chest"
                    : "Center Chest";
          props.onLogoPlace(placement, point.x, point.y, point.surface);
          props.onZoneSelect("Logo");
        } else {
          const sideSleeve =
            sideView &&
            point.y > -0.82 &&
            (selectedView === "Left Side" ? point.x < -0.35 : point.x > 0.35);
          const selectedZone: StudioZone = sideSleeve
            ? selectedView === "Left Side"
              ? "Left Sleeve"
              : "Right Sleeve"
            : sideView
              ? point.y > 0.68
                ? "Collar"
                : "Body"
              : point.y > 0.68
                ? "Collar"
                : Math.abs(point.x) > 0.4 && point.y > 0.3
                  ? point.x < 0
                    ? "Left Sleeve"
                    : "Right Sleeve"
                  : "Body";
          props.onZoneSelect(selectedZone);
        }
      }
    }
    gestureRef.current = null;
  };

  const selectView = (view: StudioView) => {
    setAngle(GARMENT_VIEW_ANGLES[view]);
    props.onViewChange(view);
  };

  const sleeveStroke = (zone: StudioZone) =>
    props.activeZone === zone || props.activeZone === "Sleeves" ? "#FF6A00" : "none";
  const panelOutline = props.activeZone === "Panels" ? "#FF6A00" : "#526176";
  const sleeveHemY = longSleeves ? 435 : 250;
  const logo = (visibleSurface: Surface) =>
    props.addLogo && props.logoSurface === visibleSurface ? (
      <g transform={`translate(${logoPoint.x} ${logoPoint.y})`} pointerEvents="none">
        {props.logoDataUrl ? (
          <image
            href={props.logoDataUrl}
            x={-props.logoSize / 2}
            y={-props.logoSize / 2}
            width={props.logoSize}
            height={props.logoSize}
            preserveAspectRatio="xMidYMid meet"
          />
        ) : (
          <text
            textAnchor="middle"
            dominantBaseline="central"
            fill="#fff"
            fontSize="12"
            fontWeight="700"
          >
            {props.brand.slice(0, 16).toUpperCase()}
          </text>
        )}
      </g>
    ) : null;

  return (
    <div className="mx-auto w-full max-w-[520px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
        <span>Garment Studio · {selectedView}</span>
        <span>{props.gsm}</span>
      </div>
      <div className="overflow-hidden" style={{ perspective: "900px" }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`${props.garment.name} ${selectedView.toLowerCase()} technical flat. Drag to rotate; tap a garment zone to select or place a logo.`}
          className="block h-auto w-full touch-none cursor-grab active:cursor-grabbing"
          style={{
            aspectRatio: `${WIDTH} / ${HEIGHT}`,
            transform: `rotateY(${viewOffset}deg)`,
            transition: "transform 90ms linear",
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            gestureRef.current = null;
          }}
        >
          <defs>
            <clipPath id="garment-body-clip">
              <path d={selectedBodyPath} />
            </clipPath>
            <linearGradient id="garment-drape" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#0B1120" stopOpacity=".12" />
              <stop offset=".18" stopColor="white" stopOpacity=".08" />
              <stop offset=".5" stopColor="white" stopOpacity="0" />
              <stop offset=".82" stopColor="white" stopOpacity=".07" />
              <stop offset="1" stopColor="#0B1120" stopOpacity=".13" />
            </linearGradient>
          </defs>
          <rect width={WIDTH} height={HEIGHT} fill="#F8FAFC" />
          {sideView ? (
            <g
              transform={
                selectedView === "Right Side" ? `translate(${WIDTH} 0) scale(-1 1)` : undefined
              }
            >
              <path
                d={sideBodyPath}
                fill={props.primary}
                stroke={props.activeZone === "Body" ? "#FF6A00" : "#334155"}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {props.sleeveStyle !== "Sleeveless" && (
                <path
                  d={longSleeves ? longSideSleevePath : shortSideSleevePath}
                  fill={props.sleeveColor}
                  stroke={sleeveStroke(
                    selectedView === "Left Side" ? "Left Sleeve" : "Right Sleeve",
                  )}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              )}
              <path
                d="M238 264 Q244 278 240 302 L236 446"
                fill="none"
                stroke="#64748B"
                strokeWidth="1.2"
                strokeDasharray="3 4"
              />
              {longSleeves && (
                <path
                  d={`M199 ${sleeveHemY - 5} Q211 ${sleeveHemY + 1} 232 ${sleeveHemY + 4} L229 ${sleeveHemY + 14} Q210 ${sleeveHemY + 12} 196 ${sleeveHemY + 6} Z`}
                  fill={props.cuffColor}
                  stroke="#475569"
                  strokeWidth="1"
                />
              )}
              <path
                d="M250 464 Q280 473 310 464 M251 469 Q280 478 309 469"
                fill="none"
                stroke="#475569"
                strokeWidth="1"
              />
              <path
                d="M255 154 Q279 163 301 157"
                fill="none"
                stroke={props.trim}
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M253 160 Q279 169 303 162"
                fill="none"
                stroke={props.trim}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              {props.garment.id === "hoodie" && (
                <path
                  d="M259 158 Q279 145 298 158 L306 181 Q280 190 252 179 Z"
                  fill={props.trim}
                  stroke="#334155"
                  strokeWidth="1.5"
                />
              )}
            </g>
          ) : (
            <g>
              <path
                d={selectedBodyPath}
                fill={props.primary}
                stroke={props.activeZone === "Body" ? "#FF6A00" : "#334155"}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {props.sleeveStyle !== "Sleeveless" && (
                <>
                  <path
                    d={sleevePanel}
                    fill={props.sleeveColor}
                    stroke={sleeveStroke("Left Sleeve")}
                    strokeWidth={sleeveStroke("Left Sleeve") === "none" ? 0 : 2}
                    strokeLinejoin="round"
                  />
                  <path
                    d={sleevePanel}
                    transform={`translate(${WIDTH} 0) scale(-1 1)`}
                    fill={props.sleeveColor}
                    stroke={sleeveStroke("Right Sleeve")}
                    strokeWidth={sleeveStroke("Right Sleeve") === "none" ? 0 : 2}
                    strokeLinejoin="round"
                  />
                  <path
                    d="M194 163 Q213 181 195 221 M366 163 Q347 181 365 221"
                    fill="none"
                    stroke="#64748B"
                    strokeWidth="1.1"
                    strokeDasharray="3 4"
                  />
                  <path
                    d={`M124 ${sleeveHemY} Q141 ${sleeveHemY + 8} 158 ${sleeveHemY}`}
                    fill="none"
                    stroke="#475569"
                    strokeWidth="1.4"
                  />
                  <path
                    d={`M436 ${sleeveHemY} Q419 ${sleeveHemY + 8} 402 ${sleeveHemY}`}
                    fill="none"
                    stroke="#475569"
                    strokeWidth="1.4"
                  />
                  {longSleeves && (
                    <g fill={props.cuffColor} stroke="#475569" strokeWidth="1">
                      <path
                        d={`M122 ${sleeveHemY - 7} L156 ${sleeveHemY - 7} L158 ${sleeveHemY + 11} L126 ${sleeveHemY + 12} Z`}
                      />
                      <path
                        d={`M438 ${sleeveHemY - 7} L404 ${sleeveHemY - 7} L402 ${sleeveHemY + 11} L434 ${sleeveHemY + 12} Z`}
                      />
                    </g>
                  )}
                </>
              )}
              {props.addPanels && (
                <g clipPath="url(#garment-body-clip)">
                  {props.panelStyle === "Side Mesh Panels" ? (
                    <>
                      <path
                        d="M194 216 L220 210 L220 464 L197 461 Z"
                        fill={props.panelColor}
                        stroke={panelOutline}
                        strokeWidth="1.5"
                      />
                      <path
                        d="M366 216 L340 210 L340 464 L363 461 Z"
                        fill={props.panelColor}
                        stroke={panelOutline}
                        strokeWidth="1.5"
                      />
                    </>
                  ) : props.panelStyle === "Shoulder Yoke" ? (
                    <path
                      d="M171 176 Q224 171 280 205 Q336 171 389 176 L373 229 Q329 220 280 244 Q231 220 187 229 Z"
                      fill={props.panelColor}
                      stroke={panelOutline}
                      strokeWidth="1.5"
                    />
                  ) : (
                    <path
                      d="M190 247 Q280 254 370 247 L370 311 Q280 318 190 311 Z"
                      fill={props.panelColor}
                      stroke={panelOutline}
                      strokeWidth="1.5"
                    />
                  )}
                </g>
              )}
              {props.addStripes && (
                <g
                  fill="none"
                  stroke={props.stripeColor}
                  strokeWidth={props.stripeWidth}
                  strokeLinecap="round"
                >
                  {props.stripeStyle === "Shoulder Piping" && (
                    <path d="M146 215 Q183 180 224 192 L280 205 L336 192 Q377 180 414 215" />
                  )}
                  {props.stripeStyle === "Center Racing Stripe" && (
                    <path d="M270 218 L270 465 M290 218 L290 465" />
                  )}
                  {props.stripeStyle === "Chest Band" && (
                    <path d="M200 269 Q280 279 360 269" strokeWidth={props.stripeWidth * 2} />
                  )}
                  {props.stripeStyle === "Double Cuff Stripes" && longSleeves && (
                    <path
                      d={`M116 ${sleeveHemY - 13} L146 ${sleeveHemY - 13} M116 ${sleeveHemY - 4} L146 ${sleeveHemY - 4} M414 ${sleeveHemY - 13} L444 ${sleeveHemY - 13} M414 ${sleeveHemY - 4} L444 ${sleeveHemY - 4}`}
                    />
                  )}
                </g>
              )}
              {props.garment.id === "hoodie" && surface === "Front" && (
                <>
                  <path
                    d="M230 151 Q228 112 280 102 Q332 112 330 151 L310 174 Q280 166 250 174 Z"
                    fill={props.trim}
                    stroke="#334155"
                    strokeWidth="2"
                  />
                  <path
                    d="M280 117 L280 165 M235 366 Q280 351 325 366 L337 414 Q280 426 223 414 Z"
                    fill={props.primary}
                    stroke="#526176"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M235 366 Q280 379 325 366"
                    fill="none"
                    stroke="#526176"
                    strokeWidth="1"
                    strokeDasharray="3 4"
                  />
                </>
              )}
              {props.garment.id === "track" && surface === "Front" && (
                <>
                  <path
                    d="M262 150 L262 468 M298 150 L298 468"
                    fill="none"
                    stroke={props.trim}
                    strokeWidth="3"
                  />
                  <path
                    d="M280 174 L280 464"
                    fill="none"
                    stroke="#334155"
                    strokeWidth="1.2"
                    strokeDasharray="3 5"
                  />
                </>
              )}
              <path
                d={surface === "Front" ? frontCollar : backCollar}
                fill={props.trim}
                stroke="#526176"
                strokeWidth="1.2"
              />
              <path
                d={
                  surface === "Front"
                    ? "M236 145 Q249 163 280 163 Q311 163 324 145 M241 149 Q252 168 280 168 Q308 168 319 149"
                    : "M236 145 Q250 154 280 154 Q310 154 324 145 M241 149 Q253 161 280 161 Q307 161 319 149"
                }
                fill="none"
                stroke="#64748B"
                strokeWidth="1"
                strokeDasharray="2 2"
                strokeLinecap="round"
              />
              <path
                d="M280 169 L280 456"
                fill="none"
                stroke="url(#garment-drape)"
                strokeWidth="52"
              />
              {props.garment.id === "football" && surface === "Front" && (
                <path
                  d="M242 145 L280 180 L318 145"
                  fill="none"
                  stroke={props.trim}
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
              )}
              <path
                d="M207 467 Q280 477 353 467 M209 472 Q280 482 351 472"
                fill="none"
                stroke="#475569"
                strokeWidth="1"
              />
              {surface === "Back" && props.addBackPrint && (
                <g textAnchor="middle" fill="#fff" stroke="#334155" strokeWidth="1">
                  <text x="280" y="250" fontSize="18" fontWeight="700" strokeWidth="0">
                    {props.backName.slice(0, 16).toUpperCase()}
                  </text>
                  <text
                    x="280"
                    y="365"
                    fontSize="96"
                    fontWeight="900"
                    strokeWidth="2"
                    paintOrder="stroke"
                  >
                    {props.backNumber.slice(0, 3)}
                  </text>
                </g>
              )}
            </g>
          )}
          {!sideView && logo(surface)}
        </svg>
      </div>
      <div
        className="grid grid-cols-4 gap-1 border-t border-slate-100 p-2"
        role="group"
        aria-label="Garment view"
      >
        {GARMENT_VIEWS.map((view) => (
          <Button
            key={view}
            type="button"
            size="sm"
            variant={selectedView === view ? "default" : "outline"}
            aria-pressed={selectedView === view}
            onClick={() => selectView(view)}
          >
            {view}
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
            const nextAngle = Number(event.target.value);
            setAngle(nextAngle);
            props.onViewChange(closestGarmentView(nextAngle));
          }}
        />
      </label>
      <p className="pb-2 text-center text-[11px] text-slate-500">
        {props.addLogo
          ? "Drag to rotate · tap a front/back zone to place your logo"
          : "Drag to rotate · Tap a garment zone to select"}
      </p>
    </div>
  );
}

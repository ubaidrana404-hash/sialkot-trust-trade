import { useRef, useState, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";

type Surface = "Front" | "Back";
type StudioView = Surface | "Left Side" | "Right Side";
type StudioZone = "Body" | "Sleeves" | "Panels" | "Stripes" | "Collar" | "Logo" | "Back Print";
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
  view: Surface;
  activeZone: StudioZone;
  onZoneSelect: (zone: StudioZone) => void;
  onViewChange: (view: Surface) => void;
  onLogoPlace: (placement: Placement, x: number, y: number, surface: Surface) => void;
};

type Gesture = { x: number; y: number; moved: boolean; draggingLogo: boolean };
type GarmentPoint = { x: number; y: number; surface: Surface };

const WIDTH = 560;
const HEIGHT = 620;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const bodyPath =
  "M211 145 Q226 133 244 139 Q280 155 316 139 Q334 133 349 145 L378 162 Q393 169 407 181 L391 218 L366 203 L361 452 Q360 474 339 477 L221 477 Q200 474 199 452 L194 203 L169 218 L153 181 Q167 169 182 162 Z";
const sleevePath =
  "M183 158 Q163 162 150 178 L116 216 Q108 225 114 237 L143 282 Q148 289 156 283 L201 249 L218 172 Z";
const longSleevePath =
  "M183 158 Q163 162 150 178 L116 216 Q108 225 114 237 L143 282 Q148 289 156 283 L149 425 Q147 435 157 438 L185 443 L201 249 L218 172 Z";
const frontNeckline = "M238 142 Q241 174 280 177 Q319 174 322 142";
const backNeckline = "M238 142 Q244 161 280 164 Q316 161 322 142";

function isLongSleeve(garmentId: string, sleeveStyle: string) {
  return sleeveStyle === "Long Sleeve" || garmentId === "hoodie" || garmentId === "track";
}

export function GarmentStudio3D(props: StudioProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const gestureRef = useRef<Gesture | null>(null);
  const [selectedView, setSelectedView] = useState<StudioView>(props.view);

  const surface: Surface = selectedView === "Back" ? "Back" : "Front";
  const sideView = selectedView === "Left Side" || selectedView === "Right Side";
  const longSleeves = isLongSleeve(props.garment.id, props.sleeveStyle);
  const cuffY = longSleeves ? 434 : 281;
  const pointFromPointer = (clientX: number, clientY: number): GarmentPoint | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const bounds = svg.getBoundingClientRect();
    const px = ((clientX - bounds.left) * WIDTH) / bounds.width;
    const py = ((clientY - bounds.top) * HEIGHT) / bounds.height;
    return {
      x: clamp((px - WIDTH / 2) / 130, -1.1, 1.1),
      y: clamp((300 - py) / 190, -0.9, 1.02),
      surface,
    };
  };
  const logoPoint = {
    x: WIDTH / 2 + props.logoPositionX * 130,
    y: 300 - props.logoPositionY * 190,
  };
  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = pointFromPointer(event.clientX, event.clientY);
    const draggingLogo =
      point !== null &&
      props.addLogo &&
      Math.hypot(point.x * 130 + WIDTH / 2 - logoPoint.x, 300 - point.y * 190 - logoPoint.y) <
        Math.max(props.logoSize * 0.8, 24);
    gestureRef.current = {
      x: event.clientX,
      y: event.clientY,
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
    }
  };
  const handlePointerUp = (event: PointerEvent<SVGSVGElement>) => {
    const gesture = gestureRef.current;
    if (!gesture) return;
    if (!gesture.moved && !gesture.draggingLogo) {
      const point = pointFromPointer(event.clientX, event.clientY);
      if (point && Math.abs(point.x) < 1.18 && point.y > -0.9 && point.y < 0.88) {
        if (props.addLogo) {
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
          props.onZoneSelect(
            Math.abs(point.x) > 0.42 ? "Sleeves" : point.y > 0.68 ? "Collar" : "Body",
          );
        }
      }
    }
    gestureRef.current = null;
  };
  const selectView = (view: StudioView) => {
    setSelectedView(view);
    props.onViewChange(view === "Back" ? "Back" : "Front");
  };

  const outline = props.activeZone === "Body" ? "#FF6A00" : "#334155";
  const sleeveOutline = props.activeZone === "Sleeves" ? "#FF6A00" : "#334155";
  const panelOutline = props.activeZone === "Panels" ? "#FF6A00" : "#526176";
  const mirroredSide = selectedView === "Right Side";

  return (
    <div className="mx-auto w-full max-w-[520px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
        <span>2D Garment Studio · {selectedView}</span>
        <span>{props.gsm}</span>
      </div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`${props.garment.name} ${selectedView.toLowerCase()} technical flat. Tap to place a logo or select a garment zone; drag a placed logo to adjust.`}
        className="block h-auto w-full touch-none cursor-crosshair"
        style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          gestureRef.current = null;
        }}
      >
        <defs>
          <clipPath id="garment-body-clip">
            <path d={bodyPath} />
          </clipPath>
        </defs>
        <rect width={WIDTH} height={HEIGHT} fill="#F8FAFC" />
        {sideView ? (
          <g transform={mirroredSide ? `translate(${WIDTH} 0) scale(-1 1)` : undefined}>
            <path
              d="M253 166 Q265 151 279 150 L294 159 Q306 171 311 193 L324 222 L316 251 L307 269 L311 438 Q310 466 294 477 L265 477 Q250 469 251 442 L253 278 Q239 265 235 242 L236 204 Q239 182 253 166 Z"
              fill={props.primary}
              stroke={outline}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d={
                longSleeves
                  ? "M259 169 Q247 167 243 185 L230 228 Q227 239 235 247 L252 257 L265 227 L273 181 Z"
                  : "M259 169 Q247 167 243 185 L231 217 L252 232 L269 198 Z"
              }
              fill={props.sleeveColor}
              stroke={sleeveOutline}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M251 249 Q265 257 309 250"
              fill="none"
              stroke="#64748B"
              strokeWidth="1.2"
              strokeDasharray="3 4"
            />
            <path
              d="M259 466 Q281 472 304 465 M260 471 Q281 477 304 470"
              fill="none"
              stroke="#475569"
              strokeWidth="1"
            />
            {longSleeves && (
              <path
                d={`M232 ${cuffY - 5} Q241 ${cuffY + 1} 252 ${cuffY + 5} L248 ${cuffY + 16} Q238 ${cuffY + 12} 228 ${cuffY + 6} Z`}
                fill={props.cuffColor}
                stroke="#475569"
                strokeWidth="1"
              />
            )}
            {props.garment.id === "hoodie" && (
              <path
                d="M267 158 Q280 146 294 158 L300 178 Q281 187 260 177 Z"
                fill={props.trim}
                stroke="#334155"
                strokeWidth="1.5"
              />
            )}
            {props.addLogo && props.logoSurface === surface && (
              <g transform={`translate(${logoPoint.x} ${logoPoint.y})`}>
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
            )}
          </g>
        ) : (
          <g>
            <g transform="translate(560 0) scale(-1 1)">
              {props.sleeveStyle !== "Sleeveless" && (
                <path
                  d={longSleeves ? longSleevePath : sleevePath}
                  fill={props.sleeveColor}
                  stroke={sleeveOutline}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              )}
              <path
                d={bodyPath}
                fill={props.primary}
                stroke={outline}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {props.addPanels && (
                <g clipPath="url(#garment-body-clip)">
                  {props.panelStyle === "Side Mesh Panels" ? (
                    <>
                      <path
                        d="M198 205 L225 201 L224 463 L200 461 Z"
                        fill={props.panelColor}
                        stroke={panelOutline}
                        strokeWidth="1.5"
                      />
                      <path
                        d="M362 205 L335 201 L336 463 L360 461 Z"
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
                      d={`M116 ${cuffY - 13} L146 ${cuffY - 13} M116 ${cuffY - 4} L146 ${cuffY - 4} M414 ${cuffY - 13} L444 ${cuffY - 13} M414 ${cuffY - 4} L444 ${cuffY - 4}`}
                    />
                  )}
                </g>
              )}
              {props.sleeveStyle !== "Sleeveless" && longSleeves && (
                <g fill={props.cuffColor} stroke="#475569" strokeWidth="1">
                  <path
                    d={`M114 ${cuffY - 7} L145 ${cuffY - 7} L148 ${cuffY + 11} L119 ${cuffY + 12} Z`}
                  />
                  <path
                    d={`M415 ${cuffY - 7} L446 ${cuffY - 7} L441 ${cuffY + 12} L412 ${cuffY + 11} Z`}
                  />
                </g>
              )}
              {props.garment.id === "hoodie" && surface === "Front" && (
                <>
                  <path
                    d="M230 153 Q228 112 280 102 Q332 112 330 153 L310 174 Q280 166 250 174 Z"
                    fill={props.trim}
                    stroke="#334155"
                    strokeWidth="2"
                  />
                  <path
                    d="M280 112 L280 163 M235 366 Q280 351 325 366 L337 414 Q280 426 223 414 Z"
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
                    d="M262 144 L262 468 M298 144 L298 468"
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
              {props.garment.id === "football" && surface === "Front" && (
                <path
                  d="M239 144 Q248 178 280 181 Q312 178 321 144"
                  fill="none"
                  stroke={props.trim}
                  strokeWidth="5"
                />
              )}
              <path
                d={surface === "Front" ? frontNeckline : backNeckline}
                fill="none"
                stroke={props.garment.id === "football" ? props.trim : "#64748B"}
                strokeWidth={props.garment.id === "football" ? 4 : 1.5}
                strokeLinecap="round"
              />
              {props.garment.id !== "football" && (
                <>
                  <path
                    d={
                      surface === "Front"
                        ? "M235 139 Q241 178 280 182 Q319 178 325 139"
                        : "M235 139 Q244 165 280 168 Q316 165 325 139"
                    }
                    fill="none"
                    stroke={props.trim}
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                  <path
                    d={
                      surface === "Front"
                        ? "M237 139 Q244 174 280 178 Q316 174 323 139"
                        : "M237 139 Q246 162 280 164 Q314 162 323 139"
                    }
                    fill="none"
                    stroke="#526176"
                    strokeWidth="1"
                    strokeDasharray="2 3"
                  />
                </>
              )}
              {props.sleeveStyle !== "Sleeveless" && (
                <>
                  <path
                    d={
                      longSleeves
                        ? "M116 425 Q131 433 151 432 M410 432 Q429 433 444 425"
                        : "M116 277 Q132 286 149 282 M411 282 Q428 286 444 277"
                    }
                    fill="none"
                    stroke="#475569"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M185 163 Q191 187 199 203 M375 163 Q369 187 361 203"
                    fill="none"
                    stroke="#64748B"
                    strokeWidth="1.1"
                    strokeDasharray="3 4"
                  />
                </>
              )}
              <path
                d="M209 464 Q280 473 351 464 M211 469 Q280 478 349 469"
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
            {props.addLogo && props.logoSurface === surface && (
              <g transform={`translate(${logoPoint.x} ${logoPoint.y})`}>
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
            )}
          </g>
        )}
      </svg>
      <div
        className="grid grid-cols-4 gap-1 border-t border-slate-100 p-2"
        role="group"
        aria-label="Garment view"
      >
        {(["Front", "Back", "Left Side", "Right Side"] as const).map((view) => (
          <Button
            key={view}
            type="button"
            size="sm"
            variant={selectedView === view ? "default" : "outline"}
            onClick={() => selectView(view)}
          >
            {view}
          </Button>
        ))}
      </div>
      <p className="pb-2 text-center text-[11px] text-slate-500">
        {props.addLogo
          ? "Tap garment to place logo · drag placed logo to adjust"
          : "Tap a garment zone to select"}
      </p>
    </div>
  );
}

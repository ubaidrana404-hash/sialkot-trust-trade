import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";

type Surface = "Front" | "Back";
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

type Point3 = { x: number; y: number; z: number };
type Point2 = { x: number; y: number; depth: number };
type CameraGesture = { x: number; y: number; lastX: number; moved: boolean; draggingLogo: boolean };
type Triangle = { points: [Point3, Point3, Point3]; color: string; depth: number };

const WIDTH = 560;
const HEIGHT = 620;
const SCALE = 205;
const BODY_ROWS: Array<[number, number]> = [
  [0.82, 0.2],
  [0.66, 0.47],
  [0.28, 0.42],
  [-0.5, 0.34],
  [-0.94, 0.43],
];
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function project(point: Point3, angle: number): Point2 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const x = c * point.x + s * point.z;
  const depth = -s * point.x + c * point.z;
  const perspective = 1.35 / (1.35 - depth * 0.16);
  return {
    x: WIDTH / 2 + x * SCALE * perspective,
    y: HEIGHT / 2 - point.y * SCALE * perspective,
    depth,
  };
}

function shade(hex: string, factor: number) {
  const raw = Number.parseInt(hex.slice(1), 16);
  const channel = (shift: number) => clamp(Math.round(((raw >> shift) & 255) * factor), 0, 255);
  return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`;
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  points: Point3[],
  angle: number,
  fill: string,
  stroke = "#263244",
  lineWidth = 1.5,
) {
  const projected = points.map((point) => project(point, angle));
  ctx.beginPath();
  projected.forEach((point, index) =>
    index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y),
  );
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function drawLine(
  ctx: CanvasRenderingContext2D,
  points: Point3[],
  angle: number,
  color: string,
  width = 1,
  dash: number[] = [],
) {
  const projected = points.map((point) => project(point, angle));
  ctx.beginPath();
  projected.forEach((point, index) =>
    index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y),
  );
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.stroke();
  ctx.setLineDash([]);
}

function surfacePoint(x: number, y: number, surface: Surface) {
  return { x, y, z: surface === "Front" ? 0.19 : -0.19 };
}

function makeTriangleMesh(
  garmentId: string,
  primary: string,
  sleeveColor: string,
  sleeveStyle: string,
  angle: number,
) {
  const triangles: Triangle[] = [];
  const push = (points: [Point3, Point3, Point3], color: string) => {
    triangles.push({
      points,
      color,
      depth: points.reduce((sum, point) => sum + project(point, angle).depth, 0) / 3,
    });
  };
  const sides: Surface[] = ["Back", "Front"];
  for (const surface of sides) {
    for (let row = 0; row < BODY_ROWS.length - 1; row++) {
      const [y1, w1] = BODY_ROWS[row]!;
      const [y2, w2] = BODY_ROWS[row + 1]!;
      for (let column = 0; column < 4; column++) {
        const t1 = -1 + column / 2;
        const t2 = t1 + 0.5;
        const z = surface === "Front" ? 0.19 : -0.19;
        const p1 = { x: t1 * w1, y: y1, z };
        const p2 = { x: t2 * w1, y: y1, z };
        const p3 = { x: t2 * w2, y: y2, z };
        const p4 = { x: t1 * w2, y: y2, z };
        const light =
          (column === 1 || column === 2 ? 1.05 : 0.88) * (row === 0 ? 1.05 : row === 3 ? 0.92 : 1);
        const color = shade(primary, surface === "Front" ? light : light * 0.78);
        push([p1, p2, p3], color);
        push([p1, p3, p4], color);
      }
    }

    if (sleeveStyle !== "Sleeveless") {
      for (const direction of [-1, 1]) {
        const long =
          sleeveStyle === "Long Sleeve" || garmentId === "hoodie" || garmentId === "track";
        const endY = long ? -0.6 : 0.12;
        const outerX = long ? 1.17 : 1.2;
        const points: Point3[] = [
          { x: direction * 0.38, y: 0.62, z: 0.17 },
          { x: direction * 0.7, y: 0.43, z: 0.18 },
          { x: direction * 1.03, y: 0.16, z: 0.14 },
          { x: direction * outerX, y: endY, z: 0.1 },
          { x: direction * 1.02, y: endY, z: -0.1 },
          { x: direction * 0.91, y: 0.1, z: -0.14 },
          { x: direction * 0.52, y: 0.34, z: -0.16 },
        ];
        if (surface === "Front") {
          push([points[0]!, points[1]!, points[6]!], shade(sleeveColor, 0.94));
          push([points[1]!, points[2]!, points[5]!], shade(sleeveColor, 1.06));
          push([points[1]!, points[5]!, points[6]!], shade(sleeveColor, 1.02));
          push([points[2]!, points[3]!, points[4]!], shade(sleeveColor, 0.88));
          push([points[2]!, points[4]!, points[5]!], shade(sleeveColor, 0.96));
        } else {
          push([points[0]!, points[6]!, points[1]!], shade(sleeveColor, 0.68));
          push([points[1]!, points[5]!, points[2]!], shade(sleeveColor, 0.72));
          push([points[1]!, points[6]!, points[5]!], shade(sleeveColor, 0.7));
          push([points[2]!, points[4]!, points[3]!], shade(sleeveColor, 0.66));
          push([points[2]!, points[5]!, points[4]!], shade(sleeveColor, 0.7));
        }
      }
    }
  }
  return triangles.sort((a, b) => a.depth - b.depth);
}

export function GarmentStudio3D(props: StudioProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gestureRef = useRef<CameraGesture | null>(null);
  const angleRef = useRef(props.view === "Back" ? Math.PI : 0);
  const snapFrameRef = useRef<number | null>(null);
  const [angle, setAngle] = useState(angleRef.current);
  const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!props.logoDataUrl) {
      setLogoImage(null);
      return;
    }
    const image = new Image();
    image.onload = () => setLogoImage(image);
    image.onerror = () => console.error("Could not render uploaded logo in 3D studio");
    image.src = props.logoDataUrl;
  }, [props.logoDataUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = WIDTH * ratio;
    canvas.height = HEIGHT * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, WIDTH, HEIGHT);
    context.fillStyle = "#F8FAFC";
    context.fillRect(0, 0, WIDTH, HEIGHT);

    const floor = context.createRadialGradient(WIDTH / 2, 490, 12, WIDTH / 2, 490, 230);
    floor.addColorStop(0, "rgba(15,23,42,.16)");
    floor.addColorStop(1, "rgba(15,23,42,0)");
    context.fillStyle = floor;
    context.fillRect(50, 430, 460, 110);

    const triangles = makeTriangleMesh(
      props.garment.id,
      props.primary,
      props.sleeveColor,
      props.sleeveStyle,
      angle,
    );
    for (const triangle of triangles) {
      const points = triangle.points.map((point) => project(point, angle));
      context.beginPath();
      context.moveTo(points[0]!.x, points[0]!.y);
      context.lineTo(points[1]!.x, points[1]!.y);
      context.lineTo(points[2]!.x, points[2]!.y);
      context.closePath();
      context.fillStyle = triangle.color;
      context.fill();
    }

    const visibleSurface: Surface = Math.cos(angle) >= 0 ? "Front" : "Back";
    const front = (x: number, y: number) => project(surfacePoint(x, y, visibleSurface), angle);
    const trace = (
      points: Array<[number, number]>,
      stroke: string,
      width: number,
      dash: number[] = [],
    ) => {
      const projected = points.map(([x, y]) => front(x, y));
      context.beginPath();
      projected.forEach((point, index) =>
        index ? context.lineTo(point.x, point.y) : context.moveTo(point.x, point.y),
      );
      context.strokeStyle = stroke;
      context.lineWidth = width;
      context.setLineDash(dash);
      context.stroke();
      context.setLineDash([]);
    };

    const outlineRows = BODY_ROWS.map(([y, w]) => [front(-w, y), front(w, y)] as const);
    context.beginPath();
    outlineRows.forEach((row, index) =>
      index ? context.lineTo(row[1].x, row[1].y) : context.moveTo(row[1].x, row[1].y),
    );
    for (let index = outlineRows.length - 1; index >= 0; index--)
      context.lineTo(outlineRows[index]![0].x, outlineRows[index]![0].y);
    context.closePath();
    context.strokeStyle = props.activeZone === "Body" ? "#FF6A00" : "#1E293B";
    context.lineWidth = props.activeZone === "Body" ? 3 : 2;
    context.stroke();

    const longSleeves =
      props.sleeveStyle === "Long Sleeve" ||
      props.garment.id === "hoodie" ||
      props.garment.id === "track";
    const cuffY = longSleeves ? -0.6 : 0.12;
    if (props.sleeveStyle !== "Sleeveless")
      for (const dir of [-1, 1]) {
        trace(
          [
            [dir * 0.38, 0.62],
            [dir * 0.7, 0.43],
            [dir * 1.03, 0.16],
            [dir * (longSleeves ? 1.17 : 1.2), cuffY],
            [dir * 1.02, cuffY],
            [dir * 0.91, 0.1],
            [dir * 0.52, 0.34],
            [dir * 0.38, 0.62],
          ],
          props.activeZone === "Sleeves" ? "#FF6A00" : "#1E293B",
          props.activeZone === "Sleeves" ? 3 : 1.8,
        );
        trace(
          [
            [dir * 0.38, 0.62],
            [dir * 0.7, 0.43],
            [dir * 1.03, 0.16],
          ],
          "#1E293B",
          1.8,
        );
        trace(
          [
            [dir * 1.04, cuffY + 0.09],
            [dir * 1.17, cuffY + 0.09],
          ],
          props.activeZone === "Collar" ? "#FF6A00" : props.cuffColor,
          6,
        );
        trace(
          [
            [dir * 1.04, cuffY + 0.07],
            [dir * 1.17, cuffY + 0.07],
          ],
          "#1E293B",
          1,
          [2, 2],
        );
        trace(
          [
            [dir * 1.04, cuffY + 0.13],
            [dir * 1.17, cuffY + 0.13],
          ],
          props.cuffColor,
          1.2,
        );
      }
    trace(
      [
        [-0.42, 0.2],
        [-0.34, -0.5],
        [-0.43, -0.88],
      ],
      "#1E293B",
      1,
      [3, 3],
    );
    trace(
      [
        [0.42, 0.2],
        [0.34, -0.5],
        [0.43, -0.88],
      ],
      "#1E293B",
      1,
      [3, 3],
    );
    trace(
      [
        [-0.38, -0.91],
        [0, -0.94],
        [0.38, -0.91],
      ],
      "#1E293B",
      1.1,
      [2, 2],
    );

    if (props.garment.id === "hoodie" && visibleSurface === "Front") {
      drawPolygon(
        context,
        [
          surfacePoint(-0.2, 0.78, visibleSurface),
          surfacePoint(-0.3, 1.03, visibleSurface),
          surfacePoint(0, 1.12, visibleSurface),
          surfacePoint(0.3, 1.03, visibleSurface),
          surfacePoint(0.2, 0.78, visibleSurface),
        ],
        angle,
        shade(props.trim, 0.9),
        "#1E293B",
        2,
      );
      drawPolygon(
        context,
        [
          surfacePoint(-0.29, -0.18, visibleSurface),
          surfacePoint(0.29, -0.18, visibleSurface),
          surfacePoint(0.35, -0.52, visibleSurface),
          surfacePoint(0, -0.62, visibleSurface),
          surfacePoint(-0.35, -0.52, visibleSurface),
        ],
        angle,
        shade(props.primary, 0.88),
        "#1E293B",
        1.5,
      );
      drawLine(
        context,
        [
          surfacePoint(-0.29, -0.18, visibleSurface),
          surfacePoint(0, -0.25, visibleSurface),
          surfacePoint(0.29, -0.18, visibleSurface),
        ],
        angle,
        "#1E293B",
        1,
        [2, 2],
      );
    }
    if (props.garment.id === "football") {
      drawLine(
        context,
        [
          surfacePoint(-0.19, 0.8, visibleSurface),
          surfacePoint(0, 0.68, visibleSurface),
          surfacePoint(0.19, 0.8, visibleSurface),
        ],
        angle,
        props.trim,
        5,
      );
      if (props.sleeveStyle === "Raglan Sleeve")
        trace(
          [
            [-0.77, 0.42],
            [-0.4, 0.18],
            [0, 0.3],
            [0.4, 0.18],
            [0.77, 0.42],
          ],
          "#1E293B",
          1.2,
        );
    } else {
      drawLine(
        context,
        [
          surfacePoint(-0.17, 0.8, visibleSurface),
          surfacePoint(0, 0.69, visibleSurface),
          surfacePoint(0.17, 0.8, visibleSurface),
        ],
        angle,
        props.trim,
        4,
      );
    }
    if (props.garment.id === "track") {
      drawLine(
        context,
        [surfacePoint(0, 0.65, visibleSurface), surfacePoint(0, -0.9, visibleSurface)],
        angle,
        props.trim,
        2,
      );
      for (let y = 0.42; y > -0.7; y -= 0.24)
        drawPolygon(
          context,
          [
            surfacePoint(-0.01, y, visibleSurface),
            surfacePoint(0.01, y, visibleSurface),
            surfacePoint(0.01, y + 0.025, visibleSurface),
            surfacePoint(-0.01, y + 0.025, visibleSurface),
          ],
          angle,
          "#1E293B",
          "#1E293B",
          0.5,
        );
    }

    if (props.addPanels) {
      if (props.panelStyle === "Side Mesh Panels") {
        for (const dir of [-1, 1])
          drawPolygon(
            context,
            [
              surfacePoint(dir * 0.36, 0.2, visibleSurface),
              surfacePoint(dir * 0.4, 0.17, visibleSurface),
              surfacePoint(dir * 0.34, -0.82, visibleSurface),
              surfacePoint(dir * 0.29, -0.84, visibleSurface),
            ],
            angle,
            props.panelColor,
            props.activeZone === "Panels" ? "#FF6A00" : "#1E293B",
            1.5,
          );
      } else if (props.panelStyle === "Shoulder Yoke") {
        drawPolygon(
          context,
          [
            surfacePoint(-0.43, 0.58, visibleSurface),
            surfacePoint(0, 0.31, visibleSurface),
            surfacePoint(0.43, 0.58, visibleSurface),
            surfacePoint(0.35, 0.67, visibleSurface),
            surfacePoint(-0.35, 0.67, visibleSurface),
          ],
          angle,
          props.panelColor,
          props.activeZone === "Panels" ? "#FF6A00" : "#1E293B",
          1.5,
        );
      } else {
        drawPolygon(
          context,
          [
            surfacePoint(-0.39, 0.1, visibleSurface),
            surfacePoint(0.39, 0.1, visibleSurface),
            surfacePoint(0.39, -0.22, visibleSurface),
            surfacePoint(-0.39, -0.22, visibleSurface),
          ],
          angle,
          props.panelColor,
          props.activeZone === "Panels" ? "#FF6A00" : "#1E293B",
          1.5,
        );
      }
    }
    if (props.addStripes) {
      context.save();
      context.lineWidth = props.stripeWidth;
      context.strokeStyle = props.stripeColor;
      if (props.stripeStyle === "Shoulder Piping")
        trace(
          [
            [-0.78, 0.42],
            [-0.42, 0.18],
            [0.42, 0.18],
            [0.78, 0.42],
          ],
          props.stripeColor,
          props.stripeWidth,
        );
      if (props.stripeStyle === "Center Racing Stripe") {
        trace(
          [
            [-0.07, 0.4],
            [-0.07, -0.9],
          ],
          props.stripeColor,
          props.stripeWidth,
        );
        trace(
          [
            [0.07, 0.4],
            [0.07, -0.9],
          ],
          props.stripeColor,
          props.stripeWidth,
        );
      }
      if (props.stripeStyle === "Chest Band")
        trace(
          [
            [-0.4, 0.02],
            [0, -0.02],
            [0.4, 0.02],
          ],
          props.stripeColor,
          props.stripeWidth * 2,
        );
      if (props.stripeStyle === "Double Cuff Stripes")
        for (const dir of [-1, 1]) {
          trace(
            [
              [dir * 1.02, cuffY + 0.14],
              [dir * 1.18, cuffY + 0.14],
            ],
            props.stripeColor,
            props.stripeWidth,
          );
          trace(
            [
              [dir * 1.02, cuffY + 0.04],
              [dir * 1.18, cuffY + 0.04],
            ],
            props.stripeColor,
            props.stripeWidth,
          );
        }
      context.restore();
    }

    const logoVisible =
      props.addLogo && (props.logoSurface === visibleSurface || Math.abs(Math.sin(angle)) > 0.82);
    if (logoVisible) {
      const logoPoint = project(
        surfacePoint(props.logoPositionX, props.logoPositionY, props.logoSurface),
        angle,
      );
      const perspectiveWidth =
        props.logoSize *
        Math.max(0.12, Math.abs(Math.cos(angle)) + Math.abs(Math.sin(angle)) * 0.35);
      if (logoImage) {
        context.drawImage(
          logoImage,
          logoPoint.x - perspectiveWidth / 2,
          logoPoint.y - props.logoSize / 2,
          perspectiveWidth,
          props.logoSize,
        );
      } else if (props.brand.trim()) {
        context.fillStyle = "#fff";
        context.font = "700 12px Arial";
        context.textAlign = "center";
        context.fillText(props.brand.slice(0, 16).toUpperCase(), logoPoint.x, logoPoint.y);
      }
    }
    if (props.addBackPrint && visibleSurface === "Back") {
      const namePoint = project(surfacePoint(0, 0.32, "Back"), angle);
      const numberPoint = project(surfacePoint(0, -0.3, "Back"), angle);
      context.fillStyle = "#fff";
      context.strokeStyle = "#1E293B";
      context.textAlign = "center";
      context.font = "800 14px Arial";
      context.fillText(props.backName.slice(0, 16).toUpperCase(), namePoint.x, namePoint.y);
      context.font = "900 82px Arial Black, Arial";
      context.lineWidth = 1.5;
      context.strokeText(props.backNumber.slice(0, 3), numberPoint.x, numberPoint.y);
      context.fillText(props.backNumber.slice(0, 3), numberPoint.x, numberPoint.y);
    }

    const sheen = context.createLinearGradient(150, 100, 430, 520);
    sheen.addColorStop(0, "rgba(255,255,255,.2)");
    sheen.addColorStop(0.38, "rgba(255,255,255,0)");
    sheen.addColorStop(0.72, "rgba(15,23,42,.12)");
    sheen.addColorStop(1, "rgba(255,255,255,.08)");
    context.globalCompositeOperation = "soft-light";
    context.fillStyle = sheen;
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.globalCompositeOperation = "source-over";
  }, [angle, logoImage, props]);

  useEffect(() => {
    angleRef.current = angle;
  }, [angle]);

  useEffect(
    () => () => {
      if (snapFrameRef.current !== null) cancelAnimationFrame(snapFrameRef.current);
    },
    [],
  );

  const positionFromPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const bounds = canvas.getBoundingClientRect();
    const sx = ((clientX - bounds.left) * WIDTH) / bounds.width;
    const sy = ((clientY - bounds.top) * HEIGHT) / bounds.height;
    const projectedX = (sx - WIDTH / 2) / SCALE;
    const projectedY = (HEIGHT / 2 - sy) / SCALE;
    const currentAngle = angleRef.current;
    const surface: Surface = Math.cos(currentAngle) >= 0 ? "Front" : "Back";
    const depth = surface === "Front" ? 0.19 : -0.19;
    const localX = Math.cos(currentAngle) * projectedX - Math.sin(currentAngle) * depth;
    const localY = projectedY;
    return { x: clamp(localX, -1.1, 1.1), y: clamp(localY, -0.9, 1.02), surface, sx, sy };
  };

  const handlePointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const location = positionFromPointer(event.clientX, event.clientY);
    const currentLogo =
      location &&
      props.addLogo &&
      Math.hypot(
        location.sx -
          project(
            surfacePoint(props.logoPositionX, props.logoPositionY, props.logoSurface),
            angleRef.current,
          ).x,
        location.sy -
          project(
            surfacePoint(props.logoPositionX, props.logoPositionY, props.logoSurface),
            angleRef.current,
          ).y,
      ) <
        props.logoSize * 0.8;
    gestureRef.current = {
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
      moved: false,
      draggingLogo: Boolean(currentLogo),
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const gesture = gestureRef.current;
    if (!gesture) return;
    if (Math.abs(event.clientX - gesture.x) + Math.abs(event.clientY - gesture.y) > 4)
      gesture.moved = true;
    if (gesture.draggingLogo && props.addLogo) {
      const location = positionFromPointer(event.clientX, event.clientY);
      if (location) props.onLogoPlace(props.placement, location.x, location.y, location.surface);
    } else {
      const deltaX = event.clientX - gesture.lastX;
      setAngle((current) => current + deltaX * 0.012);
    }
    gesture.lastX = event.clientX;
  };

  const handlePointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
    const gesture = gestureRef.current;
    if (!gesture) return;
    if (!gesture.moved && !gesture.draggingLogo) {
      const location = positionFromPointer(event.clientX, event.clientY);
      if (location && Math.abs(location.x) < 1.18 && location.y > -0.9 && location.y < 0.88) {
        if (props.addLogo) {
          const placement: Placement =
            location.x < -0.57
              ? "Left Sleeve"
              : location.x > 0.57
                ? "Right Sleeve"
                : location.surface === "Back"
                  ? "Back"
                  : location.x < -0.16
                    ? "Left Chest"
                    : "Center Chest";
          props.onLogoPlace(placement, location.x, location.y, location.surface);
          props.onZoneSelect("Logo");
        } else {
          props.onZoneSelect(
            Math.abs(location.x) > 0.42 ? "Sleeves" : location.y > 0.68 ? "Collar" : "Body",
          );
        }
      }
    }
    gestureRef.current = null;
  };

  const snapTo = (target: number, targetView: Surface) => {
    if (snapFrameRef.current !== null) cancelAnimationFrame(snapFrameRef.current);
    const start = angleRef.current;
    const delta = Math.atan2(Math.sin(target - start), Math.cos(target - start));
    const started = performance.now();
    const step = (now: number) => {
      const t = clamp((now - started) / 360, 0, 1);
      const eased = 1 - (1 - t) ** 3;
      const next = start + delta * eased;
      angleRef.current = next;
      setAngle(next);
      if (t < 1) snapFrameRef.current = requestAnimationFrame(step);
      else {
        angleRef.current = target;
        setAngle(target);
        snapFrameRef.current = null;
      }
    };
    snapFrameRef.current = requestAnimationFrame(step);
    props.onViewChange(targetView);
  };

  const viewLabel =
    Math.abs(Math.sin(angle)) > 0.72
      ? Math.sin(angle) < 0
        ? "Left Side"
        : "Right Side"
      : Math.cos(angle) < 0
        ? "Back"
        : "Front";

  return (
    <div className="mx-auto w-full max-w-[520px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
        <span>3D Garment Studio · {viewLabel}</span>
        <span>{props.gsm} · drag to rotate</span>
      </div>
      <canvas
        ref={canvasRef}
        aria-label={`${props.garment.name} interactive 3D model. Drag to rotate or tap to place logo.`}
        className="block h-auto w-full touch-none cursor-grab active:cursor-grabbing"
        style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          gestureRef.current = null;
        }}
      />
      <div
        className="grid grid-cols-4 gap-1 border-t border-slate-100 p-2"
        role="group"
        aria-label="3D camera view"
      >
        {[
          { label: "Front", angle: 0, view: "Front" as const },
          { label: "Back", angle: Math.PI, view: "Back" as const },
          { label: "Left Side", angle: -Math.PI / 2, view: "Front" as const },
          { label: "Right Side", angle: Math.PI / 2, view: "Front" as const },
        ].map((camera) => (
          <Button
            key={camera.label}
            type="button"
            size="sm"
            variant={viewLabel === camera.label ? "default" : "outline"}
            onClick={() => snapTo(camera.angle, camera.view)}
          >
            {camera.label}
          </Button>
        ))}
      </div>
      <p className="pb-2 text-center text-[11px] text-slate-500">
        {props.addLogo
          ? "Tap garment to place logo · drag placed logo to adjust"
          : "Drag to rotate 360° · tap a garment zone to select"}
      </p>
    </div>
  );
}

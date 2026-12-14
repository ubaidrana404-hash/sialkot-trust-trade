export type StudioProductOptions = {
  garmentId: string;
  primary: string;
  trim?: string;
  sleeveColor?: string;
  cuffColor?: string;
  panelColor?: string;
  stripeColor?: string;
  addStripes?: boolean;
  stripeStyle?: string;
  addPanels?: boolean;
  panelStyle?: string;
  sleeveLength?: "Half Sleeve" | "Full Sleeve" | "Sleeveless";
  sleeveStyle?: "Set-In Sleeve (Standard)" | "Raglan Sleeve" | "Drop-Shoulder / Oversized";
  cuffStyle?: "Ribbed Knit Cuff" | "Clean Hemmed Cuff";
  view?: "Front" | "Back" | "Left Sleeve" | "Right Sleeve";
  brand?: string;
  logoImage?: CanvasImageSource;
  logoPosition?: { x: number; y: number; size: number; rotation: number };
  addBackPrint?: boolean;
  backName?: string;
  backNumber?: string;
};

const topProducts = new Set([
  "hoodie",
  "zip-hoodie",
  "tee",
  "polo",
  "sweatshirt",
  "basketball-set",
  "soccer-kit",
  "track",
  "compression",
  "hockey-jersey",
  "biker-jacket",
  "varsity-jacket",
  "racing-suit",
  "football",
  "oversized-hoodie",
  "oversized-tee",
  "raglan-tee",
  "cricket-kit",
  "baseball-jersey",
  "ice-hockey-jersey",
  "american-football-jersey",
  "windbreaker",
  "moto-racing-jacket",
]);

const mirrorX = (value: number) => 600 - value;

function garmentPath(options: StudioProductOptions) {
  const path = new Path2D();
  const sleeveOnly = options.view === "Left Sleeve" || options.view === "Right Sleeve";
  const sleeveless = options.sleeveLength === "Sleeveless";
  const fullSleeve = options.sleeveLength === "Full Sleeve";
  const dropShoulder = options.sleeveStyle === "Drop-Shoulder / Oversized";
  if (sleeveOnly) {
    if (sleeveless) return path;
    const endY = fullSleeve ? 565 : 380;
    path.moveTo(246, 145);
    path.quadraticCurveTo(300, 112, 354, 145);
    path.lineTo(397, endY - 38);
    path.quadraticCurveTo(400, endY, 370, endY);
    path.lineTo(230, endY);
    path.quadraticCurveTo(200, endY, 203, endY - 38);
    path.closePath();
    return path;
  }
  if (!topProducts.has(options.garmentId)) {
    if (options.garmentId.includes("glove")) {
      path.roundRect(165, 190, 132, 350, 60);
      path.roundRect(303, 190, 132, 350, 60);
    } else if (options.garmentId.includes("belt")) {
      path.roundRect(102, 300, 396, 150, 34);
    } else if (options.garmentId.includes("duffel")) {
      path.roundRect(90, 275, 420, 230, 90);
    } else {
      path.moveTo(174, 145);
      path.lineTo(426, 145);
      path.lineTo(405, 430);
      path.lineTo(331, 635);
      path.lineTo(269, 635);
      path.lineTo(195, 430);
      path.closePath();
    }
    return path;
  }

  const shoulderY = dropShoulder ? 206 : 174;
  const sleeveEnd = fullSleeve ? 590 : 365;
  path.moveTo(235, 138);
  path.quadraticCurveTo(300, 103, 365, 138);
  if (sleeveless) {
    path.lineTo(418, 208);
    path.lineTo(402, 255);
  } else {
    path.lineTo(dropShoulder ? 458 : 445, shoulderY - 9);
    path.quadraticCurveTo(492, shoulderY + 9, 478, shoulderY + 54);
    path.lineTo(452, sleeveEnd - 30);
    path.quadraticCurveTo(449, sleeveEnd, 423, sleeveEnd);
    path.lineTo(398, sleeveEnd - 8);
    path.lineTo(397, shoulderY + 62);
  }
  path.lineTo(420, 620);
  path.quadraticCurveTo(300, 650, 180, 620);
  if (sleeveless) {
    path.lineTo(203, 255);
    path.lineTo(182, 208);
  } else {
    path.lineTo(203, shoulderY + 62);
    path.lineTo(202, sleeveEnd - 8);
    path.quadraticCurveTo(151, sleeveEnd, 148, sleeveEnd - 30);
    path.lineTo(122, shoulderY + 54);
    path.quadraticCurveTo(108, shoulderY + 9, 142, shoulderY - 9);
  }
  path.closePath();
  return path;
}

function sleeveZonePath(side: "left" | "right", options: StudioProductOptions) {
  const path = new Path2D();
  if (options.sleeveLength === "Sleeveless") return path;
  const endY = options.sleeveLength === "Full Sleeve" ? 590 : 365;
  const shoulderY = options.sleeveStyle === "Drop-Shoulder / Oversized" ? 206 : 174;
  const points = side === "left" ? (x: number) => x : mirrorX;
  path.moveTo(points(238), 143);
  path.quadraticCurveTo(points(205), 142, points(151), shoulderY - 8);
  path.quadraticCurveTo(points(113), shoulderY + 8, points(122), shoulderY + 54);
  path.lineTo(points(148), endY - 30);
  path.quadraticCurveTo(points(151), endY, points(178), endY);
  path.lineTo(points(203), endY - 8);
  path.lineTo(points(202), shoulderY + 62);
  path.quadraticCurveTo(points(215), shoulderY + 29, points(238), 143);
  path.closePath();
  return path;
}

function fillShadedFabric(
  context: CanvasRenderingContext2D,
  path: Path2D,
  color: string,
  leather: boolean,
) {
  context.save();
  context.clip(path);
  const shade = context.createLinearGradient(90, 0, 510, 0);
  shade.addColorStop(0, "#111827");
  shade.addColorStop(0.13, color);
  shade.addColorStop(0.42, "#ffffff");
  shade.addColorStop(0.58, color);
  shade.addColorStop(0.86, color);
  shade.addColorStop(1, "#0b1120");
  context.globalAlpha = 0.88;
  context.fillStyle = shade;
  context.fillRect(70, 90, 460, 570);
  context.globalAlpha = leather ? 0.08 : 0.12;
  context.strokeStyle = leather ? "#f5d0a5" : "#ffffff";
  context.lineWidth = 1;
  for (let y = 110; y < 650; y += leather ? 11 : 6) {
    context.beginPath();
    context.moveTo(90, y);
    context.bezierCurveTo(210, y + 9, 390, y - 9, 510, y + 2);
    context.stroke();
  }
  context.filter = "blur(12px)";
  context.globalAlpha = 0.18;
  context.strokeStyle = "#111827";
  context.lineWidth = 18;
  for (const foldY of [245, 412, 548]) {
    context.beginPath();
    context.moveTo(160, foldY);
    context.bezierCurveTo(235, foldY - 18, 365, foldY + 18, 440, foldY - 4);
    context.stroke();
  }
  context.globalAlpha = 1;
  context.filter = "none";
  context.restore();
}

function drawCuff(
  context: CanvasRenderingContext2D,
  options: StudioProductOptions,
  isolated: boolean,
  silhouette: Path2D,
) {
  if (options.sleeveLength === "Sleeveless") return;
  const endY = isolated
    ? options.sleeveLength === "Full Sleeve"
      ? 565
      : 380
    : options.sleeveLength === "Full Sleeve"
      ? 590
      : 365;
  const left = isolated ? 230 : 145;
  const right = isolated ? 370 : 180;
  const cuffHeight = options.cuffStyle === "Ribbed Knit Cuff" ? 25 : 8;
  context.save();
  context.clip(silhouette);
  for (const x of isolated ? [left] : [left, mirrorX(right)]) {
    context.save();
    const cuffWidth = isolated ? right - left : 36;
    context.fillStyle =
      options.cuffStyle === "Ribbed Knit Cuff"
        ? (options.cuffColor ?? options.trim ?? "#f5f5f4")
        : (options.sleeveColor ?? options.primary);
    context.fillRect(x, endY - cuffHeight, cuffWidth, cuffHeight);
    context.strokeStyle = "rgba(15,23,42,.45)";
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(x, endY - 3);
    context.lineTo(x + cuffWidth, endY - 3);
    if (options.cuffStyle === "Ribbed Knit Cuff") {
      for (let ribX = x + 5; ribX < x + cuffWidth; ribX += 6) {
        context.moveTo(ribX, endY - cuffHeight + 2);
        context.lineTo(ribX, endY - 3);
      }
    }
    context.stroke();
    if (options.addStripes && options.stripeStyle === "Double Cuff Stripes") {
      context.strokeStyle = options.stripeColor ?? "#ff6a00";
      context.lineWidth = 4;
      context.beginPath();
      context.moveTo(x, endY - cuffHeight - 5);
      context.lineTo(x + cuffWidth, endY - cuffHeight - 5);
      context.moveTo(x, endY - cuffHeight - 11);
      context.lineTo(x + cuffWidth, endY - cuffHeight - 11);
      context.stroke();
    }
    context.restore();
  }
  context.restore();
}

function drawLogo(context: CanvasRenderingContext2D, options: StudioProductOptions, path: Path2D) {
  if (!options.brand && !options.logoImage) return;
  const logo = options.logoPosition ?? { x: 0, y: 0.25, size: 38, rotation: 0 };
  context.save();
  context.clip(path);
  context.translate(300 + logo.x * 125, 375 - logo.y * 230);
  context.rotate((logo.rotation * Math.PI) / 180);
  if (options.logoImage) {
    const size = Math.max(30, Math.min(140, logo.size * 1.65));
    context.drawImage(options.logoImage, -size / 2, -size / 2, size, size);
  } else {
    context.fillStyle = "rgba(255,255,255,.92)";
    context.font = "bold 18px sans-serif";
    context.textAlign = "center";
    context.fillText((options.brand ?? "").slice(0, 12).toUpperCase(), 0, 0);
  }
  context.restore();
}

export function generateStudioProductImage(
  canvas: HTMLCanvasElement,
  options: StudioProductOptions,
) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const width = canvas.width;
  const height = canvas.height;
  context.clearRect(0, 0, width, height);
  context.fillStyle = "#eef1f4";
  context.fillRect(0, 0, width, height);
  const light = context.createRadialGradient(
    width * 0.46,
    height * 0.24,
    10,
    width * 0.5,
    height * 0.5,
    height * 0.72,
  );
  light.addColorStop(0, "#ffffff");
  light.addColorStop(1, "#e4e8ec");
  context.fillStyle = light;
  context.fillRect(0, 0, width, height);
  context.save();
  context.fillStyle = "rgba(17, 24, 39, .18)";
  context.filter = "blur(24px)";
  context.beginPath();
  context.ellipse(width * 0.5, height * 0.86, width * 0.27, height * 0.035, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();

  const scale = Math.min(width / 600, height / 750);
  context.save();
  context.translate((width - 600 * scale) / 2, (height - 750 * scale) / 2);
  context.scale(scale, scale);
  const path = garmentPath(options);
  const isolatedSleeve = options.view === "Left Sleeve" || options.view === "Right Sleeve";
  const leather =
    options.garmentId.includes("leather") ||
    options.garmentId.includes("glove") ||
    options.garmentId.includes("belt");
  fillShadedFabric(
    context,
    path,
    isolatedSleeve ? (options.sleeveColor ?? options.primary) : options.primary,
    leather,
  );
  context.save();
  context.clip(path);

  if (
    topProducts.has(options.garmentId) &&
    !isolatedSleeve &&
    options.sleeveLength !== "Sleeveless"
  ) {
    for (const side of ["left", "right"] as const) {
      const sleevePath = sleeveZonePath(side, options);
      fillShadedFabric(context, sleevePath, options.sleeveColor ?? options.primary, leather);
      if (options.addStripes && options.stripeStyle === "Shoulder Piping") {
        context.save();
        context.clip(sleevePath);
        context.strokeStyle = options.stripeColor ?? "#ff6a00";
        context.lineWidth = 7;
        context.beginPath();
        context.moveTo(side === "left" ? 154 : 446, 190);
        context.lineTo(side === "left" ? 205 : 395, 270);
        context.stroke();
        context.restore();
      }
    }
  }

  if (!isolatedSleeve && topProducts.has(options.garmentId)) {
    context.save();
    context.clip(path);
    if (
      options.addStripes &&
      options.stripeStyle !== "Shoulder Piping" &&
      options.stripeStyle !== "Double Cuff Stripes"
    ) {
      context.strokeStyle = options.stripeColor ?? "#ff6a00";
      context.fillStyle = options.stripeColor ?? "#ff6a00";
      context.lineWidth = 9;
      if (options.stripeStyle === "Center Racing Stripe") {
        context.beginPath();
        context.moveTo(288, 165);
        context.lineTo(288, 615);
        context.moveTo(312, 165);
        context.lineTo(312, 615);
        context.stroke();
      } else {
        context.fillRect(170, 335, 260, 18);
      }
    }
    if (options.addPanels) {
      context.fillStyle = options.panelColor ?? "#14213d";
      if (options.panelStyle === "Chest Color-Block") context.fillRect(155, 340, 290, 100);
      else if (options.panelStyle === "Shoulder Yoke") context.fillRect(150, 175, 300, 80);
      else {
        context.fillRect(155, 260, 34, 340);
        context.fillRect(411, 260, 34, 340);
      }
    }
    context.restore();
    drawCuff(context, options, false, path);

    context.strokeStyle = "rgba(15,23,42,.42)";
    context.lineWidth = 2;
    context.beginPath();
    if (options.sleeveStyle === "Raglan Sleeve") {
      context.moveTo(246, 140);
      context.lineTo(202, 260);
      context.moveTo(354, 140);
      context.lineTo(398, 260);
    } else {
      context.moveTo(235, 138);
      context.quadraticCurveTo(300, 182, 365, 138);
    }
    context.stroke();
    if (options.view === "Back") {
      context.strokeStyle = "rgba(15,23,42,.4)";
      context.beginPath();
      context.moveTo(205, 255);
      context.quadraticCurveTo(300, 275, 395, 255);
      context.stroke();
      context.strokeStyle = "rgba(15,23,42,.5)";
      context.lineWidth = 5;
      context.beginPath();
      context.ellipse(300, 138, 42, 18, 0, Math.PI, Math.PI * 2);
      context.stroke();
      if (options.addBackPrint) {
        context.fillStyle = "#f8fafc";
        context.font = "bold 18px sans-serif";
        context.textAlign = "center";
        context.fillText((options.backName ?? "").slice(0, 14).toUpperCase(), 300, 315);
        context.font = "bold 92px sans-serif";
        context.fillText((options.backNumber ?? "").slice(0, 3), 300, 420);
      }
    } else {
      context.strokeStyle = options.trim ?? "#f5f5f4";
      context.lineWidth = 8;
      context.beginPath();
      context.ellipse(300, 142, 39, 20, 0, 0, Math.PI * 2);
      context.stroke();
      if (options.garmentId.includes("hoodie")) {
        context.fillStyle = options.primary;
        context.beginPath();
        context.moveTo(220, 408);
        context.quadraticCurveTo(300, 385, 380, 408);
        context.lineTo(368, 480);
        context.quadraticCurveTo(300, 505, 232, 480);
        context.closePath();
        context.fill();
        context.strokeStyle = "rgba(255,255,255,.55)";
        context.lineWidth = 2;
        context.stroke();
      }
      if (options.garmentId.includes("zip") || options.garmentId.includes("jacket")) {
        context.strokeStyle = "rgba(15,23,42,.72)";
        context.lineWidth = 4;
        context.beginPath();
        context.moveTo(300, 170);
        context.lineTo(300, 620);
        context.stroke();
      }
    }
  } else if (isolatedSleeve && options.sleeveLength !== "Sleeveless") {
    context.save();
    context.clip(path);
    if (options.addStripes && options.stripeStyle === "Shoulder Piping") {
      context.strokeStyle = options.stripeColor ?? "#ff6a00";
      context.lineWidth = 7;
      context.beginPath();
      context.moveTo(240, 165);
      context.lineTo(360, 270);
      context.stroke();
    } else if (options.addStripes && options.stripeStyle === "Center Racing Stripe") {
      context.strokeStyle = options.stripeColor ?? "#ff6a00";
      context.lineWidth = 8;
      context.beginPath();
      context.moveTo(287, 155);
      context.lineTo(287, 340);
      context.moveTo(313, 155);
      context.lineTo(313, 340);
      context.stroke();
    } else if (options.addStripes && options.stripeStyle === "Chest Band") {
      context.fillStyle = options.stripeColor ?? "#ff6a00";
      context.fillRect(220, 275, 160, 12);
    }
    context.restore();
    drawCuff(context, options, true, path);
    context.strokeStyle = "rgba(15,23,42,.42)";
    context.lineWidth = 2;
    context.beginPath();
    if (options.sleeveStyle === "Raglan Sleeve") {
      context.moveTo(250, 148);
      context.lineTo(300, 245);
    } else {
      context.moveTo(246, 145);
      context.quadraticCurveTo(300, 190, 354, 145);
    }
    context.stroke();
  }

  context.restore();
  if (options.brand || options.logoImage) drawLogo(context, options, path);
  context.restore();
}

import { useEffect, useRef, useState, type PointerEvent } from "react";
import * as THREE from "three";
import { Button } from "@/components/ui/button";
import type { GarmentView } from "@/lib/garment-views";
import type { MakerSheetSpec } from "@/components/product-customizer";
import { getProductViewLabel, getProductViews } from "@/lib/product-views";

type LogoSpec = MakerSheetSpec["logoPlacements"][GarmentView];

const viewRotation: Record<GarmentView, number> = {
  Front: 0,
  Back: -Math.PI,
  "Left Sleeve": -Math.PI * 1.25,
  "Right Sleeve": -Math.PI * 0.75,
};

function makeFabricTexture(
  baseColor: string,
  stripeColor: string,
  addStripes: boolean,
  stripeStyle: string,
  stripeWidth: number,
  surface: "front" | "back" | "sleeve",
  logoDataUrl: string | null,
  brand: string,
  logo: LogoSpec | null,
  backName: string,
  backNumber: string,
  addBackPrint: boolean,
  addPanels = false,
  panelColor = "#14213D",
  panelStyle = "Side Mesh Panels",
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create the garment fabric texture canvas.");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  context.fillStyle = baseColor;
  context.fillRect(0, 0, canvas.width, canvas.height);
  const shade = context.createLinearGradient(0, 0, canvas.width, 0);
  shade.addColorStop(0, "rgba(4, 10, 22, .30)");
  shade.addColorStop(0.18, "rgba(255,255,255,.10)");
  shade.addColorStop(0.48, "rgba(255,255,255,.02)");
  shade.addColorStop(0.78, "rgba(255,255,255,.11)");
  shade.addColorStop(1, "rgba(4, 10, 22, .26)");
  context.fillStyle = shade;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.save();
  context.globalAlpha = 0.12;
  context.strokeStyle = "#FFFFFF";
  context.lineWidth = 1;
  for (let offset = -1024; offset < 2048; offset += 7) {
    context.beginPath();
    context.moveTo(offset, 0);
    context.lineTo(offset + 1024, 1024);
    context.stroke();
  }
  context.restore();

  if (addPanels && surface !== "sleeve") {
    context.fillStyle = panelColor;
    context.globalAlpha = 0.94;
    context.beginPath();
    if (panelStyle === "Shoulder Yoke") {
      context.moveTo(100, 230);
      context.quadraticCurveTo(270, 250, 512, 390);
      context.quadraticCurveTo(754, 250, 924, 230);
      context.lineTo(860, 400);
      context.quadraticCurveTo(670, 370, 512, 480);
      context.quadraticCurveTo(354, 370, 164, 400);
    } else if (panelStyle === "Chest Color-Block") {
      context.moveTo(160, 410);
      context.quadraticCurveTo(512, 470, 864, 410);
      context.lineTo(864, 575);
      context.quadraticCurveTo(512, 635, 160, 575);
    } else {
      context.moveTo(160, 270);
      context.lineTo(238, 260);
      context.lineTo(224, 930);
      context.lineTo(170, 920);
      context.closePath();
      context.fill();
      context.beginPath();
      context.moveTo(864, 270);
      context.lineTo(786, 260);
      context.lineTo(800, 930);
      context.lineTo(854, 920);
      context.closePath();
    }
    context.closePath();
    context.fill();
    context.globalAlpha = 1;
  }

  context.strokeStyle = "rgba(255,255,255,.30)";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(48, 72);
  context.bezierCurveTo(170, 105, 220, 256, 232, 420);
  context.bezierCurveTo(246, 640, 210, 840, 178, 956);
  context.moveTo(976, 72);
  context.bezierCurveTo(854, 105, 804, 256, 792, 420);
  context.bezierCurveTo(778, 640, 814, 840, 846, 956);
  context.stroke();

  if (addStripes) {
    context.strokeStyle = stripeColor;
    context.lineWidth = Math.max(stripeWidth * 5, 10);
    context.lineCap = "round";
    if (stripeStyle === "Center Racing Stripe") {
      context.beginPath();
      context.moveTo(490, 170);
      context.lineTo(490, 970);
      context.moveTo(534, 170);
      context.lineTo(534, 970);
      context.stroke();
    } else if (stripeStyle === "Chest Band") {
      context.beginPath();
      context.moveTo(160, 420);
      context.quadraticCurveTo(512, 470, 864, 420);
      context.stroke();
    } else if (stripeStyle === "Shoulder Piping") {
      context.beginPath();
      context.moveTo(120, 236);
      context.quadraticCurveTo(512, 360, 904, 236);
      context.stroke();
    } else {
      context.beginPath();
      context.moveTo(180, 875);
      context.lineTo(844, 875);
      context.moveTo(180, 906);
      context.lineTo(844, 906);
      context.stroke();
    }
  }

  if (surface === "back" && addBackPrint) {
    context.textAlign = "center";
    context.fillStyle = "#FFFFFF";
    context.strokeStyle = "rgba(11,17,32,.7)";
    context.lineWidth = 9;
    context.font = "700 50px Arial, sans-serif";
    const name = backName.slice(0, 16).toUpperCase();
    context.strokeText(name, 512, 330);
    context.fillText(name, 512, 330);
    context.font = "900 250px Arial, sans-serif";
    const number = backNumber.slice(0, 3);
    context.strokeText(number, 512, 680);
    context.fillText(number, 512, 680);
  }

  if (logo) {
    const x = 512 + logo.x * 285;
    const y = 520 - logo.y * 330;
    const size = THREE.MathUtils.clamp(logo.size * 4, 56, 240);
    context.save();
    context.translate(x, y);
    context.rotate((logo.rotation * Math.PI) / 180);
    if (logoDataUrl) {
      const image = new Image();
      image.onload = () => {
        context.drawImage(image, -size / 2, -size / 2, size, size);
        texture.needsUpdate = true;
      };
      image.onerror = () =>
        console.error("Could not load the saved logo artwork for the 3D preview.");
      image.src = logoDataUrl;
    } else {
      context.fillStyle = "#FFFFFF";
      context.font = "800 42px Arial, sans-serif";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(brand.slice(0, 16).toUpperCase(), 0, 0);
    }
    context.restore();
  }

  return texture;
}

function roundedShape(width: number, height: number, radius: number) {
  const shape = new THREE.Shape();
  const left = -width / 2;
  const right = width / 2;
  const bottom = -height / 2;
  const top = height / 2;
  shape.moveTo(left + radius, bottom);
  shape.lineTo(right - radius, bottom);
  shape.quadraticCurveTo(right, bottom, right, bottom + radius);
  shape.lineTo(right, top - radius);
  shape.quadraticCurveTo(right, top, right - radius, top);
  shape.lineTo(left + radius, top);
  shape.quadraticCurveTo(left, top, left, top - radius);
  shape.lineTo(left, bottom + radius);
  shape.quadraticCurveTo(left, bottom, left + radius, bottom);
  return shape;
}

function torsoShape(dropShoulder = false) {
  const shape = new THREE.Shape();
  shape.moveTo(dropShoulder ? -0.58 : -0.49, dropShoulder ? 0.9 : 1.02);
  shape.quadraticCurveTo(-0.24, dropShoulder ? 0.91 : 0.96, -0.2, 0.78);
  shape.quadraticCurveTo(0, 0.61, 0.2, 0.78);
  shape.quadraticCurveTo(0.24, dropShoulder ? 0.91 : 0.96, dropShoulder ? 0.58 : 0.49, dropShoulder ? 0.9 : 1.02);
  shape.quadraticCurveTo(dropShoulder ? 0.82 : 0.69, 0.92, dropShoulder ? 0.88 : 0.77, 0.76);
  shape.lineTo(0.63, 0.57);
  shape.lineTo(0.61, -0.91);
  shape.quadraticCurveTo(0.6, -1.08, 0.43, -1.09);
  shape.lineTo(-0.43, -1.09);
  shape.quadraticCurveTo(-0.6, -1.08, -0.61, -0.91);
  shape.lineTo(-0.63, 0.57);
  shape.lineTo(dropShoulder ? -0.88 : -0.77, 0.76);
  shape.quadraticCurveTo(dropShoulder ? -0.82 : -0.69, 0.92, dropShoulder ? -0.58 : -0.49, dropShoulder ? 0.9 : 1.02);
  shape.closePath();
  return shape;
}

function sleeveShape(longSleeve: boolean, sleeveStyle: MakerSheetSpec["sleeveStyle"]) {
  const shape = new THREE.Shape();
  const dropShoulder = sleeveStyle === "Drop-Shoulder / Oversized";
  shape.moveTo(0.06, dropShoulder ? 0.78 : 0.84);
  shape.quadraticCurveTo(-0.18, dropShoulder ? 0.82 : 0.88, -0.3, 0.64);
  shape.lineTo(-0.54, 0.18);
  shape.quadraticCurveTo(-0.58, 0.1, -0.51, 0.03);
  shape.lineTo(-0.34, -0.1);
  shape.lineTo(-0.22, 0.03);
  if (longSleeve) {
    shape.lineTo(-0.2, -0.92);
    shape.quadraticCurveTo(-0.19, -1, -0.1, -1.02);
    shape.lineTo(0.12, -1);
    shape.quadraticCurveTo(0.2, -0.98, 0.2, -0.89);
    shape.lineTo(0.05, 0.13);
  } else {
    shape.lineTo(-0.2, -0.36);
    shape.quadraticCurveTo(0, -0.44, 0.2, -0.36);
    shape.lineTo(0.05, 0.13);
  }
  shape.lineTo(0.32, 0.54);
  shape.quadraticCurveTo(0.23, dropShoulder ? 0.74 : 0.82, 0.06, dropShoulder ? 0.78 : 0.84);
  shape.closePath();
  return shape;
}

function remapUvs(geometry: THREE.BufferGeometry) {
  geometry.computeBoundingBox();
  const bounds = geometry.boundingBox;
  const position = geometry.getAttribute("position");
  const uv = new Float32Array(position.count * 2);
  for (let index = 0; index < position.count; index += 1) {
    const x = position.getX(index);
    const y = position.getY(index);
    uv[index * 2] = THREE.MathUtils.clamp(
      (x - (bounds?.min.x ?? -1)) / ((bounds?.max.x ?? 1) - (bounds?.min.x ?? -1)),
      0,
      1,
    );
    uv[index * 2 + 1] = THREE.MathUtils.clamp(
      (y - (bounds?.min.y ?? -1)) / ((bounds?.max.y ?? 1) - (bounds?.min.y ?? -1)),
      0,
      1,
    );
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

function fabricMaterial(color: string, map?: THREE.Texture) {
  const properties: THREE.MeshStandardMaterialParameters = {
    color: map ? "#ffffff" : color,
    roughness: 0.88,
    metalness: 0,
    side: THREE.DoubleSide,
  };
  if (map) properties.map = map;
  return new THREE.MeshStandardMaterial(properties);
}

function addExtrudedPiece(
  parent: THREE.Group,
  shape: THREE.Shape,
  material: THREE.Material,
  z: number,
  depth = 0.12,
) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.035,
    curveSegments: 18,
  });
  geometry.translate(0, 0, z);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addFabricFace(
  parent: THREE.Group,
  shape: THREE.Shape,
  texture: THREE.Texture,
  z: number,
  back = false,
) {
  const geometry = new THREE.ShapeGeometry(shape, 32);
  remapUvs(geometry);
  if (back) {
    geometry.rotateY(Math.PI);
  }
  const face = new THREE.Mesh(geometry, fabricMaterial("#ffffff", texture));
  face.position.z = z;
  face.castShadow = true;
  parent.add(face);
  return face;
}

function addSeam(parent: THREE.Group, points: THREE.Vector3[], color = "#d4d7dc", opacity = 0.55) {
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
  );
  parent.add(line);
}

function addDecal(
  parent: THREE.Group,
  spec: LogoSpec,
  imageUrl: string | null,
  brand: string,
  x: number,
  y: number,
  z: number,
  yaw = 0,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 384;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create a logo decal canvas.");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const drawBrand = () => {
    context.fillStyle = "#FFFFFF";
    context.font = "800 48px Arial, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(brand.slice(0, 16).toUpperCase(), 192, 192);
    texture.needsUpdate = true;
  };
  if (imageUrl) {
    const image = new Image();
    image.onload = () => {
      context.drawImage(image, 0, 0, 384, 384);
      texture.needsUpdate = true;
    };
    image.onerror = () =>
      console.error("Could not load the saved logo artwork for the 3D preview.");
    image.src = imageUrl;
  } else {
    drawBrand();
  }
  const size = THREE.MathUtils.clamp(spec.size / 100, 0.18, 0.48);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(size, size), material);
  decal.position.set(x, y, z);
  decal.rotation.set(0, yaw, (spec.rotation * Math.PI) / 180);
  decal.renderOrder = 5;
  parent.add(decal);
}

function buildGarmentModel(spec: MakerSheetSpec, scene: THREE.Scene) {
  const group = new THREE.Group();
  const longSleeves = spec.sleeveLength === "Full Sleeve";
  const hasSleeves = spec.sleeveLength !== "Sleeveless";
  const sleeveColor = spec.customizeSleeves ? spec.sleeveColor.hex : spec.primary.hex;
  const baseTexture = makeFabricTexture(
    spec.primary.hex,
    spec.stripeColor.hex,
    spec.addStripes,
    spec.stripeStyle,
    spec.stripeWidth,
    "front",
    spec.addLogo ? spec.logoDataUrl : null,
    spec.brand,
    spec.addLogo ? spec.logoPlacements.Front : null,
    spec.backName,
    spec.backNumber,
    false,
    spec.addPanels,
    spec.panelColor.hex,
    spec.panelStyle,
  );
  const backTexture = makeFabricTexture(
    spec.primary.hex,
    spec.stripeColor.hex,
    spec.addStripes,
    spec.stripeStyle,
    spec.stripeWidth,
    "back",
    spec.addLogo ? spec.logoDataUrl : null,
    spec.brand,
    spec.addLogo ? spec.logoPlacements.Back : null,
    spec.backName,
    spec.backNumber,
    spec.addBackPrint,
    spec.addPanels,
    spec.panelColor.hex,
    spec.panelStyle,
  );
  const leftSleeveTexture = makeFabricTexture(
    sleeveColor,
    spec.stripeColor.hex,
    spec.addStripes,
    spec.stripeStyle,
    spec.stripeWidth,
    "sleeve",
    spec.addLogo ? spec.logoDataUrl : null,
    spec.brand,
    spec.addLogo ? spec.logoPlacements["Left Sleeve"] : null,
    "",
    "",
    false,
  );
  const rightSleeveTexture = makeFabricTexture(
    sleeveColor,
    spec.stripeColor.hex,
    spec.addStripes,
    spec.stripeStyle,
    spec.stripeWidth,
    "sleeve",
    spec.addLogo ? spec.logoDataUrl : null,
    spec.brand,
    spec.addLogo ? spec.logoPlacements["Right Sleeve"] : null,
    "",
    "",
    false,
  );
  if (spec.garmentId === "duffel") {
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.43, 0.43, 1.35, 40, 1, false),
      fabricMaterial(spec.primary.hex, baseTexture),
    );
    body.rotation.z = Math.PI / 2;
    body.position.set(0, -0.05, 0.05);
    body.castShadow = true;
    group.add(body);
    for (const x of [-0.69, 0.69]) {
      const end = new THREE.Mesh(
        new THREE.CircleGeometry(0.43, 40),
        fabricMaterial(spec.primary.hex, baseTexture),
      );
      end.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2;
      end.position.set(x, -0.05, 0.05);
      group.add(end);
    }
    for (const x of [-0.35, 0.35]) {
      const handle = new THREE.Mesh(
        new THREE.TorusGeometry(0.2, 0.025, 10, 28, Math.PI),
        new THREE.MeshStandardMaterial({ color: spec.trim.hex, roughness: 0.8 }),
      );
      handle.rotation.x = Math.PI / 2;
      handle.position.set(x, 0.39, 0.04);
      group.add(handle);
    }
    scene.add(group);
    return { group, textures: [baseTexture, backTexture, leftSleeveTexture, rightSleeveTexture] };
  }
  if (spec.garmentId === "boxing-gloves") {
    const leather = fabricMaterial(spec.primary.hex);
    for (const x of [-0.39, 0.39]) {
      const fist = new THREE.Mesh(new THREE.SphereGeometry(0.39, 32, 24), leather);
      fist.scale.set(0.83, 1.02, 0.72);
      fist.position.set(x, 0.16, 0.03);
      fist.castShadow = true;
      group.add(fist);
      const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 16), leather);
      thumb.scale.set(0.78, 1.15, 0.82);
      thumb.position.set(x + (x < 0 ? 0.22 : -0.22), -0.02, 0.2);
      group.add(thumb);
      const cuff = new THREE.Mesh(
        new THREE.BoxGeometry(0.43, 0.35, 0.45, 8, 4, 3),
        fabricMaterial(spec.cuffColor.hex),
      );
      cuff.position.set(x, -0.43, 0.02);
      cuff.castShadow = true;
      group.add(cuff);
      addSeam(group, [
        new THREE.Vector3(x - 0.18, -0.35, 0.26),
        new THREE.Vector3(x + 0.18, -0.35, 0.26),
      ]);
    }
    if (spec.addLogo) {
      const logo = spec.logoPlacements.Front;
      addDecal(group, logo, spec.logoDataUrl, spec.brand, -0.39, 0.18, 0.31);
    }
    scene.add(group);
    return { group, textures: [baseTexture, backTexture, leftSleeveTexture, rightSleeveTexture] };
  }
  if (spec.garmentId === "cargo-jogger") {
    const pants = new THREE.Shape();
    pants.moveTo(-0.53, 1.0);
    pants.lineTo(0.53, 1.0);
    pants.lineTo(0.51, 0.48);
    pants.lineTo(0.42, -0.88);
    pants.quadraticCurveTo(0.4, -1.02, 0.27, -1.02);
    pants.lineTo(0.08, -1.02);
    pants.lineTo(0, -0.05);
    pants.lineTo(-0.08, -1.02);
    pants.lineTo(-0.27, -1.02);
    pants.quadraticCurveTo(-0.4, -1.02, -0.42, -0.88);
    pants.lineTo(-0.51, 0.48);
    pants.closePath();
    addExtrudedPiece(group, pants, fabricMaterial(spec.primary.hex), -0.08, 0.16);
    addFabricFace(group, pants, baseTexture, 0.09);
    addSeam(group, [
      new THREE.Vector3(-0.51, 0.48, 0.12),
      new THREE.Vector3(0, 0.4, 0.12),
      new THREE.Vector3(0.51, 0.48, 0.12),
    ]);
    if (spec.addLogo) {
      const logo = spec.logoPlacements.Front;
      addDecal(group, logo, spec.logoDataUrl, spec.brand, -0.27, 0.28, 0.13);
    }
    scene.add(group);
    return { group, textures: [baseTexture, backTexture, leftSleeveTexture, rightSleeveTexture] };
  }
  const cloth = fabricMaterial(spec.primary.hex);
  const torso = torsoShape(spec.sleeveStyle === "Drop-Shoulder / Oversized");
  addExtrudedPiece(group, torso, cloth, -0.09, 0.18);
  addFabricFace(group, torso, baseTexture, 0.14);
  addFabricFace(group, torso, backTexture, -0.1, true);

  const sleeve = sleeveShape(longSleeves, spec.sleeveStyle);
  if (hasSleeves) {
  const sleeveShapeGeometry = new THREE.ShapeGeometry(sleeve, 32);
  remapUvs(sleeveShapeGeometry);
  const sleeveFaceFront = new THREE.Mesh(
    sleeveShapeGeometry,
    fabricMaterial("#ffffff", leftSleeveTexture),
  );
  sleeveFaceFront.position.set(-0.59, 0.18, 0.16);
  sleeveFaceFront.rotation.z = 0.03;
  sleeveFaceFront.castShadow = true;
  group.add(sleeveFaceFront);

  const secondSleeveGeometry = new THREE.ShapeGeometry(sleeve, 32);
  secondSleeveGeometry.scale(-1, 1, 1);
  remapUvs(secondSleeveGeometry);
  const sleeveFaceRight = new THREE.Mesh(
    secondSleeveGeometry,
    fabricMaterial("#ffffff", rightSleeveTexture),
  );
  sleeveFaceRight.position.set(0.59, 0.18, 0.15);
  sleeveFaceRight.rotation.z = -0.03;
  sleeveFaceRight.castShadow = true;
  group.add(sleeveFaceRight);
  const sleeveBody = fabricMaterial(sleeveColor);
  addExtrudedPiece(group, sleeve, sleeveBody, 0.01, 0.1).position.x = -0.59;
  const reflectedSleeve = addExtrudedPiece(group, sleeve, sleeveBody, 0.01, 0.1);
  reflectedSleeve.scale.x = -1;
  reflectedSleeve.position.x = 0.59;

  const seamZ = 0.18;
  addSeam(group, [
    new THREE.Vector3(-0.49, 0.96, seamZ),
    new THREE.Vector3(-0.63, 0.58, seamZ),
    new THREE.Vector3(-0.61, -0.9, seamZ),
  ]);
  if (spec.sleeveStyle === "Raglan Sleeve") {
    addSeam(group, [
      new THREE.Vector3(-0.2, 0.78, seamZ),
      new THREE.Vector3(-0.52, 0.58, seamZ),
      new THREE.Vector3(-0.63, 0.2, seamZ),
    ]);
    addSeam(group, [
      new THREE.Vector3(0.2, 0.78, seamZ),
      new THREE.Vector3(0.52, 0.58, seamZ),
      new THREE.Vector3(0.63, 0.2, seamZ),
    ]);
  }
  addSeam(group, [
    new THREE.Vector3(0.49, 0.96, seamZ),
    new THREE.Vector3(0.63, 0.58, seamZ),
    new THREE.Vector3(0.61, -0.9, seamZ),
  ]);
  addSeam(group, [
    new THREE.Vector3(-0.42, -1.04, seamZ),
    new THREE.Vector3(0, -1.07, seamZ),
    new THREE.Vector3(0.42, -1.04, seamZ),
  ]);

  }

  if (hasSleeves) {
    for (const x of [-0.59, 0.59]) {
      const ribbed = spec.cuffStyle === "Ribbed Knit Cuff";
      const cuffY = longSleeves ? -0.79 : -0.31;
      const cuff = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, longSleeves ? 0.14 : 0.1, 0.22, 8, 3, 2),
        fabricMaterial(ribbed ? spec.cuffColor.hex : sleeveColor),
      );
      cuff.position.set(x, cuffY, 0.07);
      cuff.rotation.z = x < 0 ? 0.025 : -0.025;
      cuff.castShadow = true;
      group.add(cuff);
      for (let rib = 0; rib < (ribbed ? 3 : 1); rib += 1) {
        addSeam(
          group,
          [
            new THREE.Vector3(x - 0.1, cuffY - (ribbed ? 0.04 : 0.03) + rib * 0.035, 0.19),
            new THREE.Vector3(x + 0.1, cuffY - (ribbed ? 0.04 : 0.03) + rib * 0.035, 0.19),
          ],
          ribbed ? "#6b7280" : "#d7dbe0",
          0.75,
        );
      }
    }
  }

  if (spec.garmentId === "hoodie") {
    const waistband = new THREE.Mesh(
      new THREE.BoxGeometry(1.04, 0.19, 0.2, 24, 4, 4),
      fabricMaterial(spec.cuffColor.hex),
    );
    waistband.position.set(0, -1.01, 0.04);
    waistband.castShadow = true;
    group.add(waistband);
    for (let rib = 0; rib < 4; rib += 1) {
      addSeam(
        group,
        [
          new THREE.Vector3(-0.48, -1.08 + rib * 0.045, 0.15),
          new THREE.Vector3(0.48, -1.08 + rib * 0.045, 0.15),
        ],
        "#777f8b",
        0.55,
      );
    }
    const hood = new THREE.Mesh(
      new THREE.SphereGeometry(0.31, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.62),
      fabricMaterial(spec.trim.hex),
    );
    hood.position.set(0, 0.84, 0.01);
    hood.scale.set(1, 0.82, 0.52);
    hood.castShadow = true;
    group.add(hood);
    addSeam(
      group,
      [
        new THREE.Vector3(-0.1, 0.85, 0.19),
        new THREE.Vector3(0, 0.72, 0.2),
        new THREE.Vector3(0.1, 0.85, 0.19),
      ],
      "#8d929c",
      0.8,
    );
    const pocket = new THREE.Mesh(
      new THREE.ShapeGeometry(roundedShape(0.68, 0.36, 0.06), 12),
      new THREE.MeshStandardMaterial({
        color: spec.primary.hex,
        roughness: 0.95,
        side: THREE.DoubleSide,
      }),
    );
    pocket.position.set(0, -0.48, 0.16);
    pocket.castShadow = true;
    group.add(pocket);
    addSeam(group, [
      new THREE.Vector3(-0.32, -0.32, 0.18),
      new THREE.Vector3(-0.26, -0.63, 0.18),
      new THREE.Vector3(0.26, -0.63, 0.18),
      new THREE.Vector3(0.32, -0.32, 0.18),
    ]);
  } else if (spec.garmentId === "track") {
    const collar = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.19, 0.2, 12, 4, 4),
      fabricMaterial(spec.trim.hex),
    );
    collar.position.set(0, 0.89, 0.04);
    collar.castShadow = true;
    group.add(collar);
    addSeam(group, [new THREE.Vector3(0, 0.8, 0.2), new THREE.Vector3(0, -1, 0.2)], "#d8dce2", 0.9);
    for (let tooth = 0; tooth < 22; tooth += 1) {
      const y = 0.72 - tooth * 0.068;
      addSeam(
        group,
        [new THREE.Vector3(-0.02, y, 0.205), new THREE.Vector3(0.02, y, 0.205)],
        "#e8edf2",
        0.9,
      );
    }
    addSeam(group, [new THREE.Vector3(-0.34, -0.42, 0.18), new THREE.Vector3(-0.1, -0.38, 0.18)]);
    addSeam(group, [new THREE.Vector3(0.1, -0.38, 0.18), new THREE.Vector3(0.34, -0.42, 0.18)]);
  } else {
    addSeam(
      group,
      [
        new THREE.Vector3(-0.42, -1.04, 0.18),
        new THREE.Vector3(0, -1.07, 0.18),
        new THREE.Vector3(0.42, -1.04, 0.18),
      ],
      "#d7dbe0",
      0.8,
    );
  }

  if (spec.addLogo) {
    const leftSleeveLogo = spec.logoPlacements["Left Sleeve"];
    const rightSleeveLogo = spec.logoPlacements["Right Sleeve"];
    addDecal(
      group,
      leftSleeveLogo,
      spec.logoDataUrl,
      spec.brand,
      -0.72 + leftSleeveLogo.x * 0.12,
      leftSleeveLogo.y * 1.25,
      0.23,
    );
    addDecal(
      group,
      rightSleeveLogo,
      spec.logoDataUrl,
      spec.brand,
      0.72 + rightSleeveLogo.x * 0.12,
      rightSleeveLogo.y * 1.25,
      0.23,
      Math.PI,
    );
  }

  scene.add(group);
  return { group, textures: [baseTexture, backTexture, leftSleeveTexture, rightSleeveTexture] };
}

export function Garment3DPreview({ sheet }: { sheet: MakerSheetSpec }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const groupRef = useRef<THREE.Group | null>(null);
  const animationRef = useRef<number | null>(null);
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const dragRef = useRef<{ x: number; rotation: number; pinch: number | null } | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const [selectedView, setSelectedView] = useState<GarmentView>(sheet.view);
  const [renderError, setRenderError] = useState<string | null>(null);
  const availableViews = getProductViews(sheet.garmentId);
  const activeView = availableViews.includes(selectedView) ? selectedView : "Front";

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch (error) {
      console.error("Could not initialize the 3D garment renderer", error);
      setRenderError(
        "3D preview could not start in this browser. Try a browser with WebGL enabled.",
      );
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);
    renderer.domElement.className = "h-full w-full touch-none";
    renderer.domElement.setAttribute("aria-label", `${sheet.product} interactive 3D preview`);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b1120");
    const camera = new THREE.PerspectiveCamera(33, mount.clientWidth / mount.clientHeight, 0.1, 50);
    camera.position.set(0, 0.05, 4.7);
    cameraRef.current = camera;

    scene.add(new THREE.HemisphereLight("#eff6ff", "#334155", 2.2));
    const keyLight = new THREE.DirectionalLight("#fff4e8", 4.2);
    keyLight.position.set(-3.2, 4, 4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight("#9ec5ff", 1.6);
    fillLight.position.set(3, 1, -3);
    scene.add(fillLight);
    const rimLight = new THREE.PointLight("#ff9c52", 1.1, 10);
    rimLight.position.set(2, 2.5, 2);
    scene.add(rimLight);
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(2.4, 64),
      new THREE.MeshStandardMaterial({ color: "#18243b", roughness: 0.92 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.25;
    floor.position.z = -0.2;
    floor.receiveShadow = true;
    scene.add(floor);
    const model = buildGarmentModel(sheet, scene);
    groupRef.current = model.group;
    model.group.position.y = 0.06;

    const resizeObserver = new ResizeObserver(() => {
      if (!mount.clientWidth || !mount.clientHeight) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    });
    resizeObserver.observe(mount);
    let frame = 0;
    const renderFrame = () => {
      frame = requestAnimationFrame(renderFrame);
      renderer.render(scene, camera);
    };
    renderFrame();

    return () => {
      cancelAnimationFrame(frame);
      if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
      resizeObserver.disconnect();
      model.textures.forEach((texture) => texture.dispose());
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => {
            if ("map" in material && material.map) material.map.dispose();
            material.dispose();
          });
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
      rendererRef.current = null;
      groupRef.current = null;
      cameraRef.current = null;
    };
  }, [sheet]);

  const selectView = (view: GarmentView) => {
    const group = groupRef.current;
    if (!group) return;
    if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
    const start = group.rotation.y;
    let target = viewRotation[view];
    while (target - start > Math.PI) target -= Math.PI * 2;
    while (target - start < -Math.PI) target += Math.PI * 2;
    const startedAt = performance.now();
    const animate = (now: number) => {
      const progress = Math.min((now - startedAt) / 650, 1);
      const eased = 1 - (1 - progress) ** 3;
      group.rotation.y = start + (target - start) * eased;
      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        animationRef.current = null;
      }
    };
    animationRef.current = requestAnimationFrame(animate);
    setSelectedView(view);
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const group = groupRef.current;
    const camera = cameraRef.current;
    if (!group || !camera) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const values = [...pointersRef.current.values()];
    const first = values[0];
    const second = values[1];
    const pinch = first && second ? Math.hypot(first.x - second.x, first.y - second.y) : null;
    dragRef.current = { x: event.clientX, rotation: group.rotation.y, pinch };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const group = groupRef.current;
    const camera = cameraRef.current;
    if (!group || !camera || !pointersRef.current.has(event.pointerId)) return;
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const drag = dragRef.current;
    if (!drag) return;
    const values = [...pointersRef.current.values()];
    if (values.length > 1) {
      const first = values[0];
      const second = values[1];
      if (!first || !second) return;
      const distance = Math.hypot(first.x - second.x, first.y - second.y);
      if (drag.pinch !== null && distance > 0) {
        camera.position.z = THREE.MathUtils.clamp(
          camera.position.z + (drag.pinch - distance) * 0.008,
          3.2,
          6.5,
        );
      }
      dragRef.current = { ...drag, pinch: distance };
    } else {
      if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
      group.rotation.y = drag.rotation + (event.clientX - drag.x) * 0.012;
      setSelectedView(
        availableViews.reduce((closest, view) => {
          const angle = THREE.MathUtils.euclideanModulo(-group.rotation.y * (180 / Math.PI), 360);
          const distanceToView = (candidate: GarmentView) => {
            const targetAngle = -viewRotation[candidate] * (180 / Math.PI);
            const delta = Math.abs(angle - targetAngle);
            return Math.min(delta, 360 - delta);
          };
          return distanceToView(view) < distanceToView(closest) ? view : closest;
        }, "Front"),
      );
    }
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(event.pointerId);
    dragRef.current = null;
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#0B1120] text-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FF8A3D]">
            Realistic 3D Studio
          </p>
          <p className="mt-1 text-sm font-semibold">
            {sheet.product} · {sheet.material}
          </p>
        </div>
        <p className="hidden text-xs text-slate-400 sm:block">
          Drag to orbit · pinch to zoom · 360° preview
        </p>
      </div>
      <div className="relative min-h-0 flex-1">
        <div
          ref={mountRef}
          className="absolute inset-0"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
        {renderError && (
          <div className="absolute inset-0 grid place-items-center bg-[#0B1120] p-6 text-center text-sm text-amber-100">
            {renderError}
          </div>
        )}
        {!renderError && sheet.photoByView?.[activeView] && (
          <figure className="absolute right-4 top-4 w-28 overflow-hidden rounded-lg border border-white/20 bg-[#111827]/90 p-1.5 shadow-lg sm:right-6 sm:top-6 sm:w-40">
            <img
              src={sheet.photoByView?.[activeView]}
              alt={`${sheet.product} ${activeView.toLowerCase()} source photo`}
              className="aspect-[4/5] w-full rounded object-contain"
            />
            <figcaption className="pt-1 text-center text-[9px] font-semibold text-slate-200">
              {activeView} photo reference
            </figcaption>
          </figure>
        )}
        {!renderError && (
          <div className="pointer-events-none absolute bottom-4 left-0 right-0 text-center text-xs text-slate-400">
            {getProductViewLabel(sheet.garmentId, activeView)} view · {sheet.gsm} ·{" "}
            {sheet.brand || "Unbranded sample"}
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2 border-t border-white/10 p-3 sm:grid-cols-3 sm:px-6">
        {availableViews.map((view) => (
          <Button
            key={view}
            type="button"
            size="sm"
            variant={activeView === view ? "default" : "outline"}
            className={
              activeView === view
                ? "bg-[#FF6A00] text-white hover:bg-orange-500"
                : "border-white/20 text-white hover:bg-white/10"
            }
            aria-pressed={activeView === view}
            onClick={() => selectView(view)}
          >
            {getProductViewLabel(sheet.garmentId, view)}
          </Button>
        ))}
      </div>
    </div>
  );
}

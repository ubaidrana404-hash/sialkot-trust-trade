export const GARMENT_VIEWS = [
  "Front",
  "Right Side",
  "Back",
  "Left Side",
  "Left Sleeve",
  "Right Sleeve",
] as const;

export type GarmentView = (typeof GARMENT_VIEWS)[number];
export type GarmentSurface = GarmentView;

export const GARMENT_VIEW_ANGLES: Record<GarmentView, number> = {
  Front: 0,
  "Right Side": 90,
  Back: 180,
  "Left Side": 270,
  "Left Sleeve": 315,
  "Right Sleeve": 45,
};

export function normalizeGarmentAngle(angle: number) {
  return ((angle % 360) + 360) % 360;
}

export function closestGarmentView(angle: number): GarmentView {
  const normalizedAngle = normalizeGarmentAngle(angle);
  return GARMENT_VIEWS.reduce((closest, view) => {
    const closestDistance = Math.abs(
      ((normalizedAngle - GARMENT_VIEW_ANGLES[closest] + 540) % 360) - 180,
    );
    const candidateDistance = Math.abs(
      ((normalizedAngle - GARMENT_VIEW_ANGLES[view] + 540) % 360) - 180,
    );
    return candidateDistance < closestDistance ? view : closest;
  }, GARMENT_VIEWS[0]);
}

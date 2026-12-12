import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { GarmentStudio3D } from "@/components/garment-studio-3d";
import { GARMENT_VIEWS, type GarmentView } from "@/lib/garment-views";

function StudioHarness({ garmentId = "football" }: { garmentId?: string }) {
  const [view, setView] = useState<GarmentView>("Front");
  return (
    <GarmentStudio3D
      garment={{
        id: garmentId,
        name: garmentId === "hoodie" ? "Pullover Hoodie" : "Football Jersey",
      }}
      primary="#165DCE"
      trim="#F5F5F4"
      sleeveColor="#165DCE"
      cuffColor="#F5F5F4"
      panelColor="#14213D"
      stripeColor="#FF6A00"
      sleeveStyle="Short Sleeve"
      panelStyle="Side Mesh Panels"
      stripeStyle="Shoulder Piping"
      stripeWidth={3}
      addPanels={false}
      addStripes={false}
      addLogo={false}
      addBackPrint={false}
      gsm="140 GSM"
      brand="APEX"
      placement="Left Chest"
      logoDataUrl={null}
      logoSize={38}
      logoPositionX={-0.2}
      logoPositionY={0.36}
      logoRotation={0}
      logoSurface={view}
      backName=""
      backNumber=""
      view={view}
      activeZone="Body"
      onZoneSelect={() => undefined}
      onViewChange={setView}
      onLogoPlace={() => undefined}
      onLogoRotate={() => undefined}
    />
  );
}

describe("Garment Studio views", () => {
  it("shows six presets and identifies side and standalone sleeve views", async () => {
    render(<StudioHarness />);

    for (const view of GARMENT_VIEWS) {
      expect(screen.getByRole("button", { name: view })).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole("button", { name: "Right Side" }));
    expect(await screen.findByText("Garment Studio · Right Side")).toBeInTheDocument();
    expect(screen.getByRole("img").getAttribute("aria-label")).toContain("Side panel logo zone");

    fireEvent.click(screen.getByRole("button", { name: "Left Sleeve" }));
    expect(await screen.findByText("Garment Studio · Left Sleeve")).toBeInTheDocument();
  });

  it("renders a standalone sleeve without any torso or detached cuff geometry", () => {
    render(<StudioHarness garmentId="hoodie" />);
    fireEvent.click(screen.getByRole("button", { name: "Right Sleeve" }));

    const svg = screen.getByRole("img");
    const paths = [...svg.querySelectorAll("path:not(defs path)")].map(
      (path) => path.getAttribute("d") ?? "",
    );
    expect(paths.some((path) => path.startsWith("M232 132 Q280 91 328 132"))).toBe(true);
    expect(paths.some((path) => path.includes("M228 153 L180 173"))).toBe(false);
    expect(paths.some((path) => path.includes("M151 421"))).toBe(false);
  });

  it("attaches hoodie wrist cuffs directly to the long sleeves", () => {
    render(<StudioHarness garmentId="hoodie" />);

    const svg = screen.getByRole("img");
    const paths = [...svg.querySelectorAll("path:not(defs path)")].map(
      (path) => path.getAttribute("d") ?? "",
    );
    expect(paths.some((path) => path.startsWith("M151 421 Q171 426 195 420"))).toBe(true);
  });

  it("uses relevant views for sleeveless and accessory products", () => {
    for (const productId of ["basketball-set", "cargo-jogger", "boxing-gloves", "duffel"]) {
      const { unmount } = render(<StudioHarness garmentId={productId} />);
      expect(
        screen.getByRole("button", { name: productId === "boxing-gloves" ? "Palm" : "Front" }),
      ).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Back" })).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Left Sleeve" })).not.toBeInTheDocument();
      unmount();
    }
  });

  it("renders an isolated standalone mockup for every catalog product", () => {
    const products = [
      "hoodie",
      "zip-hoodie",
      "tee",
      "polo",
      "sweatshirt",
      "cargo-jogger",
      "basketball-set",
      "football",
      "soccer-kit",
      "track",
      "compression",
      "hockey-jersey",
      "biker-jacket",
      "varsity-jacket",
      "racing-suit",
      "boxing-gloves",
      "duffel",
    ];
    const silhouettes = new Set<string>();

    for (const productId of products) {
      const { unmount } = render(<StudioHarness garmentId={productId} />);
      const svg = screen.getByRole("img");
      const clipId = svg.querySelector("clipPath")?.id;
      const geometry = [...svg.querySelectorAll("path")]
        .map((path) => path.getAttribute("d"))
        .join("|");
      expect(clipId).toContain(`mockup-${productId}`);
      expect(geometry).toBeTruthy();
      silhouettes.add(geometry);
      unmount();
    }
    expect(silhouettes.size).toBeGreaterThan(10);
  });
});

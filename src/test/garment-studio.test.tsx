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
    expect(paths.some((path) => path.includes("M233 128 Q280 84 327 128"))).toBe(true);
    expect(paths.some((path) => path.startsWith("M230 143"))).toBe(false);
    expect(paths.some((path) => path.startsWith("M195 454"))).toBe(false);
  });

  it("attaches hoodie wrist cuffs directly to the long sleeves", () => {
    render(<StudioHarness garmentId="hoodie" />);

    const svg = screen.getByRole("img");
    const paths = [...svg.querySelectorAll("path:not(defs path)")].map(
      (path) => path.getAttribute("d") ?? "",
    );
    expect(paths.some((path) => path.startsWith("M151 416 Q170 421 193 416"))).toBe(true);
    expect(paths.some((path) => path.startsWith("M122 428") || path.startsWith("M438 428"))).toBe(
      false,
    );
  });
});

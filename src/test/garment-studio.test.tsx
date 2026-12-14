import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { GarmentStudio3D } from "@/components/garment-studio-3d";
import { GARMENT_VIEWS, type GarmentView } from "@/lib/garment-views";

function StudioHarness({ garmentId = "football" }: { garmentId?: string }) {
  const [view, setView] = useState<GarmentView>("Front");
  return (
    <GarmentStudio3D
      garment={{ id: garmentId, name: "Football Jersey" }}
      primary="#165DCE"
      trim="#F5F5F4"
      sleeveColor="#165DCE"
      cuffColor="#F5F5F4"
      panelColor="#14213D"
      stripeColor="#FF6A00"
      stripeWidth={3}
      sleeveLength="Half Sleeve"
      sleeveStyle="Set-In Sleeve (Standard)"
      cuffStyle="Ribbed Knit Cuff"
      panelStyle="Side Mesh Panels"
      stripeStyle="Shoulder Piping"
      addPanels={false}
      addStripes={false}
      addLogo={false}
      addBackPrint={false}
      gsm="140 GSM"
      brand="APEX"
      placement="Left Chest"
      logoDataUrl={null}
      logo={{ size: 38, x: -0.2, y: 0.36, rotation: 0 }}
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

describe("Garment Studio generated views", () => {
  it("shows only Front, Back, Left Sleeve, and Right Sleeve", () => {
    render(<StudioHarness />);

    expect(GARMENT_VIEWS).toEqual(["Front", "Back", "Left Sleeve", "Right Sleeve"]);
    expect(screen.getAllByRole("button")).toHaveLength(4);
    for (const view of GARMENT_VIEWS) {
      expect(screen.getByRole("button", { name: view })).toBeInTheDocument();
    }
    expect(screen.queryByRole("button", { name: /side/i })).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: /front studio-rendered product/i })).toBeInTheDocument();
  });

  it("mounts one isolated view canvas at a time, including sleeve details", () => {
    const { container } = render(<StudioHarness />);
    fireEvent.click(screen.getByRole("button", { name: "Left Sleeve" }));

    expect(container.querySelectorAll("canvas")).toHaveLength(1);
    expect(
      screen.getByRole("img", { name: /left sleeve studio-rendered product/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("group", { name: /left sleeve studio preview/i })).toBeInTheDocument();
    expect(
      screen.queryByText(/studio photo needed|upload .* product photo/i),
    ).not.toBeInTheDocument();
  });

  it("keeps non-sleeved products to front and back views", () => {
    render(<StudioHarness garmentId="boxing-gloves" />);

    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Palm" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Back" })).toBeInTheDocument();
  });
});

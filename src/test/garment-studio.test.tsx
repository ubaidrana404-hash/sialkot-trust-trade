import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { GarmentStudio3D } from "@/components/garment-studio-3d";
import { GARMENT_VIEWS, type GarmentView } from "@/lib/garment-views";

const referencePhoto = "data:image/jpeg;base64,photo";
const alphaMask = "data:image/png;base64,mask";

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
      photo={referencePhoto}
      masks={{ body: alphaMask }}
      onPhotoUpload={() => undefined}
      onMaskUpload={() => undefined}
      onZoneSelect={() => undefined}
      onViewChange={setView}
      onLogoPlace={() => undefined}
      onLogoRotate={() => undefined}
    />
  );
}

describe("Garment Studio photo views", () => {
  it("shows product view presets and mounts only the selected product photo", () => {
    render(<StudioHarness />);

    for (const view of GARMENT_VIEWS.slice(0, 4)) {
      expect(screen.getByRole("button", { name: view })).toBeInTheDocument();
    }

    expect(screen.getByRole("img", { name: /front reference/i })).toHaveAttribute(
      "src",
      referencePhoto,
    );
    fireEvent.click(screen.getByRole("button", { name: "Right Side" }));
    expect(
      screen.getByRole("group", { name: /right side product photo preview/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("img")).toHaveLength(1);
    expect(screen.getByLabelText("Upload Right Side product photo")).toBeInTheDocument();
  });

  it("tints only uploaded alpha-mask zones and contains no vector garment illustration", () => {
    const { container } = render(<StudioHarness />);
    const bodyTint = container.querySelector('[data-zone-mask="body"]');

    expect(bodyTint).toHaveStyle({
      maskImage: `url("${alphaMask}")`,
      backgroundColor: "rgb(22, 93, 206)",
    });
    expect(container.querySelector("svg")).toBeNull();
    expect(container.querySelectorAll("img")).toHaveLength(1);
  });

  it("keeps the active view usable when a studio photo has not been supplied", () => {
    function MissingPhoto() {
      const [view, setView] = useState<GarmentView>("Front");
      return (
        <GarmentStudio3D
          garment={{ id: "custom-style", name: "Custom style" }}
          primary="#165DCE"
          trim="#F5F5F4"
          sleeveColor="#165DCE"
          cuffColor="#F5F5F4"
          panelColor="#14213D"
          stripeColor="#FF6A00"
          stripeWidth={3}
          addPanels={false}
          addStripes={false}
          addLogo={false}
          addBackPrint={false}
          gsm="220 GSM"
          brand=""
          placement="Left Chest"
          logoDataUrl={null}
          logo={{ size: 38, x: 0, y: 0, rotation: 0 }}
          backName=""
          backNumber=""
          view={view}
          activeZone="Body"
          photo={null}
          masks={{}}
          onPhotoUpload={() => undefined}
          onMaskUpload={() => undefined}
          onZoneSelect={() => undefined}
          onViewChange={setView}
          onLogoPlace={() => undefined}
          onLogoRotate={() => undefined}
        />
      );
    }
    render(<MissingPhoto />);

    expect(screen.getByText("Studio photo needed")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Left Sleeve" }));
    expect(screen.getByLabelText("Upload Left Sleeve product photo")).toBeInTheDocument();
  });
});

import { describe, expect, it } from "vitest";
import { createProductTemplate } from "@/lib/product-templates";

describe("universal product templates", () => {
  it("preserves per-view photos and zone masks without fabricating missing views", () => {
    const template = createProductTemplate(
      {
        id: "custom-style",
        name: "Uploaded style",
        category: "Clothing & Streetwear",
        moq: 50,
        basePrice: 12,
      },
      { Front: "front-photo", Back: "back-photo" },
      { Front: { body: "front-mask", collar: "collar-mask" } },
    );

    expect(template).toMatchObject({
      id: "custom-style",
      moq: 50,
      basePrice: 12,
      views: { Front: "front-photo", Back: "back-photo" },
      masks: { Front: { body: "front-mask", collar: "collar-mask" } },
    });
    expect(Object.keys(template.views)).toEqual(["Front", "Back", "Left Sleeve", "Right Sleeve"]);
    expect(Object.keys(template.masks)).toEqual(["Front", "Back", "Left Sleeve", "Right Sleeve"]);
  });
});

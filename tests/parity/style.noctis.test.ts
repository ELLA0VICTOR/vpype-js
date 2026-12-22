import { describe, expect, it } from "vitest";

import { parseSvg } from "../../src/svg/reader";
import { rootValues } from "../../src/svg/style";

describe("rootValues", () => {
  it("provides the svgelements defaults for color and fill", () => {
    expect(rootValues()).toStrictEqual({ color: "black", fill: "black" });
  });

  it("keeps the default color when the SVG root specifies only fill", () => {
    const { svgValues } = parseSvg('<svg fill="red"/>');

    expect(svgValues.color).toBe("black");
    expect(svgValues.fill).toBe("red");
  });

  it("keeps the default fill when the SVG root specifies only color", () => {
    const { svgValues } = parseSvg('<svg color="blue"/>');

    expect(svgValues.color).toBe("blue");
    expect(svgValues.fill).toBe("black");
  });
});

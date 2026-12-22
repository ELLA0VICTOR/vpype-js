import { describe, expect, it } from "vitest";

import { paperConfigFromSize } from "../../src/config";
import type { PaperConfig, PlotterConfig } from "../../src/config";

const fixedPaper: PaperConfig = {
  name: "fixed",
  paperSize: [600, 900],
  paperOrientation: null,
  xRange: null,
  yRange: null,
  yAxisUp: false,
  originLocation: [0, 0],
  originLocationReference: "topleft",
  info: "",
  rotate180: false,
  setPs: null,
  finalPuParams: null,
  akaNames: [],
};

const plotter: PlotterConfig = {
  name: "test-plotter",
  plotterUnitLength: 1,
  penCount: 1,
  info: "",
  paperConfigs: [fixedPaper],
};

describe("paperConfigFromSize", () => {
  it.each([null, undefined])("returns null for a missing page size (%s)", (pageSize) => {
    expect(paperConfigFromSize(plotter, pageSize)).toBeNull();
  });

  it("skips flexible paper and returns the matching fixed paper", () => {
    const flexiblePaper: PaperConfig = { ...fixedPaper, name: "flexible", paperSize: null };
    const mixedPlotter = { ...plotter, paperConfigs: [flexiblePaper, fixedPaper] };

    expect(paperConfigFromSize(mixedPlotter, [600, 900])).toBe(fixedPaper);
  });

  it("matches paper in its configured orientation", () => {
    expect(paperConfigFromSize(plotter, [600, 900])).toBe(fixedPaper);
  });

  it("matches paper with both dimensions swapped", () => {
    expect(paperConfigFromSize(plotter, [900, 600])).toBe(fixedPaper);
  });

  it("rejects a match on only the rotated width", () => {
    expect(paperConfigFromSize(plotter, [900, 700])).toBeNull();
  });

  it("rejects a match on only the rotated height", () => {
    expect(paperConfigFromSize(plotter, [700, 600])).toBeNull();
  });
});

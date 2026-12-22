import { beforeEach, describe, expect, it, vi } from "vitest";

// The bundled HPGL device IDs listed in the README, sorted for comparison.
const BUNDLED_DEVICE_IDS = [
  "artisan",
  "dmp_161",
  "dxy",
  "hp7440a",
  "hp7475a",
  "hp7550",
  "sketchmate",
];

describe("getPlotterList", () => {
  beforeEach(() => {
    // loadConfig mutates the module's store. Each test starts with a fresh one.
    vi.resetModules();
  });

  it("lists exactly the documented bundled HPGL devices before loading user config", async () => {
    const { getPlotterList } = await import("../../src/config");

    expect(getPlotterList().sort()).toEqual(BUNDLED_DEVICE_IDS);
  });

  it("includes a custom device ID alongside the bundled devices after loadConfig", async () => {
    const { getPlotterList, loadConfig } = await import("../../src/config");

    loadConfig({
      device: {
        studio_plotter: {
          name: "Studio Plotter",
          plotter_unit_length: "0.025mm",
          pen_count: 2,
          paper: [
            {
              name: "a4",
              paper_size: ["210mm", "297mm"],
              y_axis_up: true,
              origin_location: [0, 0],
            },
          ],
        },
      },
    });

    expect(getPlotterList().sort()).toEqual([...BUNDLED_DEVICE_IDS, "studio_plotter"]);
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  // Re-import the real module so each test starts with a fresh config store.
  vi.resetModules();
});

describe("loadConfig", () => {
  it("overwrites device scalars and appends incoming papers in order", async () => {
    const { getPlotterConfig, loadConfig } = await import("../../src/config");

    loadConfig({
      device: {
        noctis_plotter: {
          plotter_unit_length: 1,
          pen_count: 2,
          info: "Original plotter",
          paper: [
            { name: "small", paper_size: [10, 15], y_axis_up: false, origin_location: [0, 0] },
          ],
        },
      },
    });
    loadConfig({
      device: {
        noctis_plotter: {
          plotter_unit_length: 0.5,
          pen_count: 4,
          info: "Updated plotter",
          paper: [
            { name: "medium", paper_size: [20, 30], y_axis_up: false, origin_location: [0, 0] },
            { name: "large", paper_size: [30, 45], y_axis_up: false, origin_location: [0, 0] },
          ],
        },
      },
    });

    const plotter = getPlotterConfig("noctis_plotter");
    expect(plotter?.plotterUnitLength).toBe(0.5);
    expect(plotter?.penCount).toBe(4);
    expect(plotter?.info).toBe("Updated plotter");
    expect(plotter?.paperConfigs.map(({ name, paperSize }) => ({ name, paperSize }))).toStrictEqual([
      { name: "small", paperSize: [10, 15] },
      { name: "medium", paperSize: [20, 30] },
      { name: "large", paperSize: [30, 45] },
    ]);
  });

  it("replaces a named pen config and retains other pen configs", async () => {
    const { getPenConfig, loadConfig } = await import("../../src/config");

    loadConfig({
      pen_config: {
        drawing: { layers: [{ layer_id: 1, color: "red" }, { layer_id: 2, color: "blue" }] },
        outlining: { layers: [{ layer_id: 3, color: "black" }] },
      },
    });
    expect(getPenConfig("drawing")).toStrictEqual({
      layers: [{ layer_id: 1, color: "red" }, { layer_id: 2, color: "blue" }],
    });

    loadConfig({
      pen_config: {
        drawing: { layers: [{ layer_id: 1, color: "green", pen_width: "0.5mm" }] },
      },
    });
    loadConfig({});

    expect(getPenConfig("drawing")).toStrictEqual({
      layers: [{ layer_id: 1, color: "green", pen_width: "0.5mm" }],
    });
    expect(getPenConfig("outlining")).toStrictEqual({ layers: [{ layer_id: 3, color: "black" }] });
  });

  it("preserves pen configs when loading a command-only document", async () => {
    const { getPenConfig, getPlotterConfig, loadConfig } = await import("../../src/config");

    loadConfig({
      pen_config: {
        technical: { layers: [{ layer_id: 7, name: "Draft", color: "black", pen_width: "0.3mm" }] },
      },
    });
    loadConfig({ command: { write: { default_hpgl_device: "hp7475a" } } });

    expect(getPlotterConfig(null)?.name).toBe("hp7475a");
    expect(getPenConfig("technical")).toStrictEqual({
      layers: [{ layer_id: 7, name: "Draft", color: "black", pen_width: "0.3mm" }],
    });
    expect(getPenConfig("unconfigured")).toBeNull();
  });

  it("retains an omitted write setting and overwrites an explicitly supplied one", async () => {
    const { getPlotterConfig, loadConfig } = await import("../../src/config");

    expect(getPlotterConfig(null)).toBeNull();
    loadConfig({ command: { write: { default_hpgl_device: "hp7475a" } } });
    expect(getPlotterConfig(null)?.name).toBe("hp7475a");

    loadConfig({ command: { write: {} } });
    expect(getPlotterConfig(null)?.name).toBe("hp7475a");

    loadConfig({ command: { write: { default_hpgl_device: "hp7550" } } });
    expect(getPlotterConfig(null)?.name).toBe("hp7550");
  });
});

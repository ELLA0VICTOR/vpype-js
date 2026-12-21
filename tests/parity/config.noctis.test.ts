import { beforeEach, describe, expect, it, vi } from "vitest";

const deviceData = { plotter_unit_length: 0.5, pen_count: 2, paper: [] };

function expectedPlotter(name: string) {
  return {
    name,
    plotterUnitLength: 0.5,
    penCount: 2,
    info: "",
    paperConfigs: [],
  };
}

describe("getPlotterConfig", () => {
  let config: typeof import("../../src/config");

  beforeEach(async () => {
    // loadConfig merges into a module-level store, so start with a fresh store.
    vi.resetModules();
    config = await import("../../src/config");
  });

  it.each([null, undefined])("uses the configured default for %s", (device) => {
    config.loadConfig({
      device: { "parity-default": deviceData },
      command: { write: { default_hpgl_device: "parity-default" } },
    });

    expect(config.getPlotterConfig(device)).toStrictEqual(expectedPlotter("parity-default"));
  });

  it("uses an explicit device name instead of the configured default", () => {
    config.loadConfig({
      device: { "parity-default": deviceData, "parity-explicit": deviceData },
      command: { write: { default_hpgl_device: "parity-default" } },
    });

    expect(config.getPlotterConfig("parity-explicit")).toStrictEqual(
      expectedPlotter("parity-explicit")
    );
  });

  it("returns null with no write config even when a device is named 'null'", () => {
    config.loadConfig({ device: { "null": deviceData } });

    expect(config.getPlotterConfig("null")).toStrictEqual(expectedPlotter("null"));
    expect(config.getPlotterConfig(null)).toBeNull();
  });

  it("does not coerce a numeric default to a device name", () => {
    config.loadConfig({
      device: { "42": deviceData },
      command: { write: { default_hpgl_device: 42 } },
    });

    expect(config.getPlotterConfig("42")).toStrictEqual(expectedPlotter("42"));
    expect(config.getPlotterConfig(null)).toBeNull();
  });
});

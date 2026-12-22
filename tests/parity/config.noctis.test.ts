import { describe, expect, it } from "vitest";

import { getPenConfig, loadConfig } from "../../src/config";

const configName = "noctis-parity-technical-pens";

function loadTechnicalPens() {
  loadConfig({
    pen_config: {
      [configName]: {
        layers: [
          { layer_id: 1, name: "Outline", color: "#000000", pen_width: "0.35mm" },
          { layer_id: 2, name: "Detail", color: "#336699", pen_width: "0.18mm" },
        ],
      },
    },
  });
}

describe("getPenConfig", () => {
  it("returns the configured layers for a loaded pen configuration", () => {
    loadTechnicalPens();

    expect(getPenConfig(configName)).toStrictEqual({
      layers: [
        { layer_id: 1, name: "Outline", color: "#000000", pen_width: "0.35mm" },
        { layer_id: 2, name: "Detail", color: "#336699", pen_width: "0.18mm" },
      ],
    });
  });

  it("returns null for an unknown name even when another pen configuration is loaded", () => {
    loadTechnicalPens();

    expect(getPenConfig("noctis-parity-unknown-pens")).toBeNull();
  });
});

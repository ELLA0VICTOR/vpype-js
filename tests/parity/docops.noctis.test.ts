import { describe, expect, it, vi } from "vitest";

import { Document } from "../../src/model/document";
import { trim } from "../../src/ops/docops";
import { linePoints } from "../../src/types";

describe("trim", () => {
  it("leaves the document unchanged when the selected layer has no geometry", () => {
    const doc = new Document();
    doc.add([[2, 8, 18, 40]], 1);
    doc.add([], 2);

    expect(trim(doc, 4, 4, [2])).toBe(doc);
    expect(doc.layer(2).lines).toEqual([]);
    expect(doc.layer(1).lines.map(linePoints)).toEqual([[[2, 8], [18, 40]]]);
  });

  it.each([
    { axis: "X", marginX: 10, marginY: 4, bounds: [10, 12, 10, 36] },
    { axis: "Y", marginX: 4, marginY: 20, bounds: [6, 24, 14, 24] },
  ])("collapses an oversized $axis margin to the midpoint", ({ marginX, marginY, bounds }) => {
    const doc = new Document();
    doc.add([[2, 8, 18, 40]], 1);
    const layer = doc.layer(1);
    // The real crop discards degenerate rectangles regardless of their position.
    const crop = vi.spyOn(layer, "crop");

    trim(doc, marginX, marginY);

    expect(crop.mock.calls).toEqual([bounds]);
    expect(layer.lines).toEqual([]);
  });

  it("keeps coincident crop edges finite when margins are exactly half the dimensions", () => {
    // These coordinates are finite, but adding either pair of coincident edges
    // would overflow. Exact half-margins need no midpoint calculation.
    const origin = 2 ** 1023;
    const step = 2 ** 971;
    const centerX = origin + step;
    const centerY = origin + 2 * step;
    const doc = new Document();
    doc.add([[origin, origin, origin + 2 * step, origin + 4 * step]], 1);
    const layer = doc.layer(1);
    const crop = vi.spyOn(layer, "crop");

    trim(doc, step, 2 * step);

    expect(crop.mock.calls).toEqual([[centerX, centerY, centerX, centerY]]);
    expect(layer.lines).toEqual([]);
  });
});

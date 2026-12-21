import { describe, expect, it } from "vitest";

import { Document } from "../../src/model/document";
import { LineCollection } from "../../src/model/line-collection";
import { splitdist } from "../../src/ops/docops";

function linesByLayer(document: Document): Record<number, number[][]> {
  return Object.fromEntries(
    [...document.layers].map(([id, layer]) => [id, layer.lines.map((line) => Array.from(line))])
  );
}

describe("splitdist", () => {
  it("splits at exactly the cumulative distance and keeps the remaining paths in order", () => {
    const doc = new Document();
    doc.setLayer(4, [
      [0, 0, 6, 0],
      [0, 1, 4, 1],
      [0, 2, 3, 2],
      [0, 3, 2, 3],
    ]);

    // The first two paths total 10; the last two total 5 after the distance resets.
    expect(linesByLayer(splitdist(doc, 10))).toEqual({
      4: [
        [0, 0, 6, 0],
        [0, 1, 4, 1],
      ],
      1: [
        [0, 2, 3, 2],
        [0, 3, 2, 3],
      ],
    });
  });

  it("leaves unselected layers intact even when they exceed the split distance", () => {
    const doc = new Document();
    doc.setLayer(1, [
      [0, 0, 12, 0],
      [0, 1, 3, 1],
    ]);
    doc.setLayer(4, [
      [0, 2, 11, 2],
      [0, 3, 2, 3],
    ]);

    expect(linesByLayer(splitdist(doc, 10, [4]))).toEqual({
      1: [
        [0, 0, 12, 0],
        [0, 1, 3, 1],
      ],
      4: [[0, 2, 11, 2]],
      2: [[0, 3, 2, 3]],
    });
  });

  it("preserves layer metadata on both the original layer ID and the new layer", () => {
    const doc = new Document();
    doc.setLayer(
      1,
      new LineCollection(
        [
          [0, 0, 12, 0],
          [0, 1, 3, 1],
        ],
        { vp_name: "contours", vp_pen_width: 2.5 }
      )
    );

    const result = splitdist(doc, 10);

    expect(result.layer(1).property("vp_name")).toBe("contours");
    expect(result.layer(1).property("vp_pen_width")).toBe(2.5);
    expect(result.layer(2).property("vp_name")).toBe("contours");
    expect(result.layer(2).property("vp_pen_width")).toBe(2.5);
  });

  it("keeps each split layer's name tied to its source when splitting multiple layers", () => {
    const doc = new Document();
    doc.setLayer(
      3,
      new LineCollection(
        [
          [0, 0, 10, 0],
          [0, 1, 3, 1],
        ],
        { vp_name: "contours" }
      )
    );
    doc.setLayer(
      5,
      new LineCollection(
        [
          [0, 2, 11, 2],
          [0, 3, 2, 3],
        ],
        { vp_name: "hatching" }
      )
    );

    const result = splitdist(doc, 10);

    expect(linesByLayer(result)).toEqual({
      1: [[0, 1, 3, 1]],
      2: [[0, 3, 2, 3]],
      3: [[0, 0, 10, 0]],
      5: [[0, 2, 11, 2]],
    });
    expect(
      Object.fromEntries([...result.layers].map(([id, layer]) => [id, layer.property("vp_name")]))
    ).toEqual({ 1: "contours", 2: "hatching", 3: "contours", 5: "hatching" });
  });
});

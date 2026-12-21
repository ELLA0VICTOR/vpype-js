import { describe, expect, it } from "vitest";

import { Document } from "../../src/model/document";
import { LineCollection } from "../../src/model/line-collection";
import { lcopy } from "../../src/ops/layerops";
import { random, setSeed } from "../../src/rng";

function paths(doc: Document, layerId: number): number[][] {
  return doc.layer(layerId).lines.map((line) => [...line]);
}

describe("lcopy", () => {
  it("excludes the destination when it is the first selected layer", () => {
    const doc = new Document();
    const existing = [0, 0, 1, 0];
    const copied = [0, 2, 1, 2];
    doc.setLayer(1, new LineCollection([existing], { vp_name: "destination", keep: true }));
    doc.setLayer(2, new LineCollection([copied], { vp_name: "source", pen: "blue" }));

    lcopy(doc, "all", 1);

    expect(paths(doc, 1)).toEqual([existing, copied]);
    expect(paths(doc, 2)).toEqual([copied]);
    expect(Object.fromEntries(doc.layer(1).metadata)).toEqual({
      vp_name: "source",
      keep: true,
      pen: "blue",
    });
  });

  it("copies only paths whose random draw is strictly below the probability", () => {
    const doc = new Document();
    const above = [0, 1, 1, 1];
    const equal = [0, 2, 1, 2];
    const below = [0, 3, 1, 3];
    const existing = [0, 4, 1, 4];
    doc.setLayer(1, new LineCollection([above, equal, below], { vp_name: "source" }));
    doc.setLayer(2, new LineCollection([existing], { vp_name: "destination" }));

    // With this seed the first three draws descend. Use the second as the exact threshold.
    setSeed(42);
    random();
    const prob = random();
    setSeed(42);

    lcopy(doc, [1], 2, { prob });

    expect(paths(doc, 2)).toEqual([existing, below]);
    expect(paths(doc, 1)).toEqual([above, equal, below]);
    expect(Object.fromEntries(doc.layer(2).metadata)).toEqual({ vp_name: "destination" });
  });

  it("does not create a new destination when no path is selected", () => {
    const doc = new Document();
    const source = [0, 0, 1, 0];
    doc.setLayer(1, new LineCollection([source]));
    setSeed(42);

    lcopy(doc, [1], "new", { prob: 0 });

    expect(doc.ids()).toEqual([1]);
    expect(paths(doc, 1)).toEqual([source]);
  });

  it("copies paths but not metadata with noProp", () => {
    const doc = new Document();
    const source = [0, 0, 1, 0];
    const existing = [0, 2, 1, 2];
    doc.setLayer(1, new LineCollection([source], { vp_name: "source", pen: "blue" }));
    doc.setLayer(2, new LineCollection([existing], { vp_name: "destination" }));

    lcopy(doc, [1], 2, { noProp: true });

    expect(paths(doc, 2)).toEqual([existing, source]);
    expect(Object.fromEntries(doc.layer(2).metadata)).toEqual({ vp_name: "destination" });
  });

  it("copies paths from multiple layers without taking any source metadata", () => {
    const doc = new Document();
    const first = [0, 0, 1, 0];
    const second = [0, 2, 1, 2];
    doc.setLayer(1, new LineCollection([first], { vp_name: "first" }));
    doc.setLayer(2, new LineCollection([second], { vp_name: "second" }));

    lcopy(doc, [1, 2], "new");

    expect(doc.ids()).toEqual([1, 2, 3]);
    expect(paths(doc, 3)).toEqual([first, second]);
    expect(Object.fromEntries(doc.layer(3).metadata)).toEqual({});
  });
});

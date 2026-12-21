import { describe, expect, it } from "vitest";

import { Document } from "../../src/model/document";
import { LineCollection } from "../../src/model/line-collection";
import { ldelete } from "../../src/ops/layerops";
import { random, setSeed } from "../../src/rng";
import { linePoints } from "../../src/types";

describe("ldelete with a per-path probability", () => {
  it("deletes paths drawn below the threshold and keeps paths drawn at or above it", () => {
    const doc = new Document();
    doc.setLayer(
      1,
      new LineCollection(
        [
          [0, 0, 1, 1],
          [2, 2, 3, 3],
          [4, 4, 5, 5],
          [6, 6, 7, 7],
        ],
        { vp_name: "selected" }
      )
    );
    doc.setLayer(2, new LineCollection([[8, 8, 9, 9]]));

    // Replay seed 42 so the draws are, in order: equal, below, below, above.
    setSeed(42);
    const prob = random();
    setSeed(42);
    ldelete(doc, [1], { prob });

    expect(doc.ids()).toEqual([1, 2]);
    expect(doc.layer(1).lines.map(linePoints)).toEqual([
      [[0, 0], [1, 1]],
      [[6, 6], [7, 7]],
    ]);
    expect(doc.layer(1).property("vp_name")).toBe("selected");
    expect(doc.layer(2).lines.map(linePoints)).toEqual([[[8, 8], [9, 9]]]);
  });

  it("keeps every selected path at probability zero", () => {
    const doc = new Document();
    doc.setLayer(1, new LineCollection([[0, 0, 1, 1], [2, 2, 3, 3]]));

    ldelete(doc, [1], { prob: 0 });

    expect(doc.ids()).toEqual([1]);
    expect(doc.layer(1).lines.map(linePoints)).toEqual([
      [[0, 0], [1, 1]],
      [[2, 2], [3, 3]],
    ]);
  });

  it("removes the selected layer when probability one deletes its last path", () => {
    const doc = new Document();
    doc.setLayer(1, new LineCollection([[0, 0, 1, 1]]));
    doc.setLayer(2, new LineCollection([[2, 2, 3, 3]]));

    ldelete(doc, [1], { prob: 1 });

    expect(doc.ids()).toEqual([2]);
    expect(doc.layer(2).lines.map(linePoints)).toEqual([[[2, 2], [3, 3]]]);
  });
});

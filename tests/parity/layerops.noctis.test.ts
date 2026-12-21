import { describe, expect, it } from "vitest";

import { Document } from "../../src/model/document";
import { LineCollection } from "../../src/model/line-collection";
import { ldelete } from "../../src/ops/layerops";
import { random, setSeed } from "../../src/rng";
import { linePoints } from "../../src/types";

describe("ldelete with a per-path probability", () => {
  it("keeps draws at or above the threshold in their original order", () => {
    const doc = new Document();
    doc.add(new LineCollection([
      [0, 0, 1, 0],
      [0, 1, 1, 1],
      [0, 2, 1, 2],
      [0, 3, 1, 3],
    ]), 2);
    doc.layer(2).setProperty("vp_name", "selected");

    // Replay the first draw exactly at the threshold. With this seed the
    // next two draws are below it, and the fourth is above it.
    setSeed(42);
    const prob = random();
    setSeed(42);
    ldelete(doc, [2], { prob });

    expect(doc.ids()).toEqual([2]);
    expect(doc.layer(2).lines.map(linePoints)).toEqual([
      [[0, 0], [1, 0]],
      [[0, 3], [1, 3]],
    ]);
    expect(doc.layer(2).property("vp_name")).toBe("selected");
  });

  it("removes a fully deleted layer without changing unselected layers", () => {
    const doc = new Document();
    doc.add(new LineCollection([[0, 0, 1, 0], [0, 1, 1, 1]]), 2);
    doc.add(new LineCollection([[0, 2, 1, 2]]), 3);

    setSeed(42);
    ldelete(doc, [2], { prob: 1 });

    expect(doc.ids()).toEqual([3]);
    expect(doc.layer(3).lines.map(linePoints)).toEqual([[[0, 2], [1, 2]]]);
  });
});

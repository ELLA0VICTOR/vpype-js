import { describe, expect, it } from "vitest";

import { Document } from "../../src/model/document";
import { LineCollection } from "../../src/model/line-collection";
import { lmove } from "../../src/ops/layerops";
import { random, setSeed } from "../../src/rng";

describe("lmove with a path probability", () => {
  it("moves only paths whose draw is strictly below the probability, in source order", () => {
    const doc = new Document();
    doc.add(new LineCollection([
      [0, 0, 1, 1],
      [2, 0, 3, 1],
      [4, 0, 5, 1],
      [6, 0, 7, 1],
      [8, 0, 9, 1],
    ]), 1);

    // Replay seed 42 with its second draw as the cutoff. Draws 1 and 4
    // are above it, draw 2 equals it, and draws 3 and 5 are below it.
    setSeed(42);
    random();
    const prob = random();
    setSeed(42);
    lmove(doc, [1], 2, { prob });

    expect(doc.ids()).toEqual([1, 2]);
    expect(doc.layer(1).lines.map((line) => [...line])).toEqual([
      [0, 0, 1, 1],
      [2, 0, 3, 1],
      [6, 0, 7, 1],
    ]);
    expect(doc.layer(2).lines.map((line) => [...line])).toEqual([
      [4, 0, 5, 1],
      [8, 0, 9, 1],
    ]);
  });

  it("moves every path and removes the emptied source at probability one", () => {
    const doc = new Document();
    doc.add(new LineCollection([[1, 2, 3, 4], [5, 6, 7, 8]]), 1);

    setSeed(42);
    lmove(doc, [1], "new", { prob: 1 });

    expect(doc.ids()).toEqual([2]);
    expect(doc.layer(2).lines.map((line) => [...line])).toEqual([
      [1, 2, 3, 4],
      [5, 6, 7, 8],
    ]);
  });

  it("keeps every path in the source without creating a destination at probability zero", () => {
    const doc = new Document();
    doc.add(new LineCollection([[1, 2, 3, 4], [5, 6, 7, 8]]), 1);

    setSeed(42);
    lmove(doc, [1], "new", { prob: 0 });

    expect(doc.ids()).toEqual([1]);
    expect(doc.layer(1).lines.map((line) => [...line])).toEqual([
      [1, 2, 3, 4],
      [5, 6, 7, 8],
    ]);
  });
});

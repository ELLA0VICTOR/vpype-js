import { describe, expect, it } from "vitest";

import { Document } from "../../src/model/document";
import { LineCollection } from "../../src/model/line-collection";
import { lmove } from "../../src/ops/layerops";
import { random, setSeed } from "../../src/rng";

describe("lmove with a path probability", () => {
  it("keeps a path whose draw equals the probability and appends only paths below it", () => {
    const doc = new Document();
    const atThreshold = [0, 0, 1, 1];
    const belowThreshold = [2, 0, 3, 1];
    const alsoBelowThreshold = [4, 0, 5, 1];
    const aboveThreshold = [6, 0, 7, 1];
    const existingDestination = [8, 0, 9, 1];
    doc.add(new LineCollection([atThreshold, belowThreshold, alsoBelowThreshold, aboveThreshold]), 1);
    doc.add(new LineCollection([existingDestination]), 2);

    // With seed 42, draws two and three are below the first, and draw four is above it.
    setSeed(42);
    const prob = random();
    setSeed(42);
    lmove(doc, [1], 2, { prob });

    expect(doc.ids()).toEqual([1, 2]);
    expect(doc.layer(1).lines.map((line) => Array.from(line))).toEqual([
      atThreshold,
      aboveThreshold,
    ]);
    expect(doc.layer(2).lines.map((line) => Array.from(line))).toEqual([
      existingDestination,
      belowThreshold,
      alsoBelowThreshold,
    ]);
  });

  it("removes the source layer when every path moves at probability one", () => {
    const doc = new Document();
    const paths = [[0, 0, 1, 1], [2, 0, 3, 1]];
    doc.add(new LineCollection(paths), 1);

    setSeed(42);
    lmove(doc, [1], 2, { prob: 1 });

    expect(doc.ids()).toEqual([2]);
    expect(doc.layer(2).lines.map((line) => Array.from(line))).toEqual(paths);
  });

  it("keeps every path in the source and creates no destination at probability zero", () => {
    const doc = new Document();
    const paths = [[0, 0, 1, 1], [2, 0, 3, 1]];
    doc.add(new LineCollection(paths), 1);

    setSeed(42);
    lmove(doc, [1], 2, { prob: 0 });

    expect(doc.ids()).toEqual([1]);
    expect(doc.layer(1).lines.map((line) => Array.from(line))).toEqual(paths);
  });
});

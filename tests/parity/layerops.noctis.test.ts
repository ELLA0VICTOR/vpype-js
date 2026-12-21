import { describe, expect, it } from "vitest";

import { Document } from "../../src/model/document";
import { LineCollection } from "../../src/model/line-collection";
import { lcopy } from "../../src/ops/layerops";
import { random, setSeed } from "../../src/rng";

const DEST_PATH = [0, 0, 1, 1];
const SOURCE_PATHS = [
  [10, 0, 11, 1],
  [20, 0, 21, 1],
  [30, 0, 31, 1],
];
const DEST_METADATA = { vp_name: "destination", retained: "destination only" };
const SOURCE_METADATA = { vp_name: "source", copied: "source only" };

function makeDoc(): Document {
  const doc = new Document();
  doc.setLayer(1, new LineCollection([DEST_PATH], DEST_METADATA));
  doc.setLayer(2, new LineCollection(SOURCE_PATHS, SOURCE_METADATA));
  return doc;
}

function paths(doc: Document, layerId: number): number[][] {
  return doc.layer(layerId).lines.map((line) => Array.from(line));
}

describe("lcopy", () => {
  it("does not copy the destination into itself when it is first in an all-layer selection", () => {
    const doc = makeDoc();
    const otherPath = [40, 0, 41, 1];
    doc.setLayer(3, new LineCollection([otherPath], { vp_name: "other" }));

    lcopy(doc, "all", 1);

    expect(paths(doc, 1)).toEqual([DEST_PATH, ...SOURCE_PATHS, otherPath]);
    expect(paths(doc, 2)).toEqual(SOURCE_PATHS);
    expect(paths(doc, 3)).toEqual([otherPath]);
    expect(Object.fromEntries(doc.layer(1).metadata)).toEqual(DEST_METADATA);
  });

  it("merges metadata from one source when copying all its paths by default", () => {
    const doc = makeDoc();

    lcopy(doc, [2], 1);

    expect(paths(doc, 1)).toEqual([DEST_PATH, ...SOURCE_PATHS]);
    expect(Object.fromEntries(doc.layer(1).metadata)).toEqual({
      vp_name: "source",
      retained: "destination only",
      copied: "source only",
    });
    expect(Object.fromEntries(doc.layer(2).metadata)).toEqual(SOURCE_METADATA);
  });

  it.each([{ dest: "new" as const }, { dest: 4 }])(
    "leaves destination $dest absent when the only source has metadata but no paths",
    ({ dest }) => {
      const doc = new Document();
      doc.setLayer(2, new LineCollection([], SOURCE_METADATA));

      lcopy(doc, [2], dest);

      expect(doc.ids()).toEqual([2]);
      expect(paths(doc, 2)).toEqual([]);
      expect(Object.fromEntries(doc.layer(2).metadata)).toEqual(SOURCE_METADATA);
    }
  );

  it("copies paths without changing destination metadata when noProp is set", () => {
    const doc = makeDoc();

    lcopy(doc, [2], 1, { noProp: true });

    expect(paths(doc, 1)).toEqual([DEST_PATH, ...SOURCE_PATHS]);
    expect(Object.fromEntries(doc.layer(1).metadata)).toEqual(DEST_METADATA);
  });

  it("copies only paths whose random draw is strictly below the probability, without metadata", () => {
    const doc = makeDoc();
    // With seed 42, the first draw is above the second and the third is below it.
    setSeed(42);
    random();
    const prob = random();
    setSeed(42);

    lcopy(doc, [2], 1, { prob });

    expect(paths(doc, 1)).toEqual([DEST_PATH, SOURCE_PATHS[2]]);
    expect(paths(doc, 2)).toEqual(SOURCE_PATHS);
    expect(Object.fromEntries(doc.layer(1).metadata)).toEqual(DEST_METADATA);
  });

  it("does not create a new layer when probability zero rejects every path", () => {
    const doc = makeDoc();
    setSeed(42);

    lcopy(doc, [2], "new", { prob: 0 });

    expect(doc.ids()).toEqual([1, 2]);
    expect(paths(doc, 1)).toEqual([DEST_PATH]);
    expect(paths(doc, 2)).toEqual(SOURCE_PATHS);
  });
});

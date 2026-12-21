import { describe, expect, it } from "vitest";

import { Document } from "../../src/model/document";
import { LineCollection } from "../../src/model/line-collection";
import { lswap } from "../../src/ops/layerops";
import { random, setSeed } from "../../src/rng";

const a = [0, 0, 1, 0];
const b = [0, 1, 1, 1];
const c = [0, 2, 1, 2];
const d = [0, 3, 1, 3];
const e = [0, 4, 1, 4];
const f = [0, 5, 1, 5];

function makeDocument(): Document {
  const doc = new Document();
  doc.add(new LineCollection([a, b, c]), 2);
  doc.add(new LineCollection([d, e, f]), 5);
  return doc;
}

describe("lswap", () => {
  it.each([
    { first: 17, second: 5, missing: 17 },
    { first: 2, second: 29, missing: 29 },
    // Distinct missing IDs make the first-layer validation observable.
    { first: 17, second: 29, missing: 17 },
  ])("reports layer $missing as missing when swapping $first and $second", (args) => {
    const doc = makeDocument();
    expect(() => lswap(doc, args.first, args.second)).toThrow(
      new Error(`layer ${args.missing} does not exist`)
    );
  });

  it.each([
    { layer: "first", draw: 2, expectedFirst: [a, b, e, f], expectedSecond: [c, d] },
    { layer: "second", draw: 6, expectedFirst: [a, b, e], expectedSecond: [c, d, f] },
  ])("keeps the path from the $layer layer whose draw equals prob", (args) => {
    const doc = makeDocument();

    // Use the real seeded draw for an exact tie: path b on draw 2 or f on draw 6.
    // For both thresholds, only c and the second-layer paths below prob move.
    setSeed(42);
    const draws = Array.from({ length: args.draw }, () => random());
    const prob = draws[args.draw - 1];
    setSeed(42);

    lswap(doc, 2, 5, { prob });

    expect(doc.layer(2).lines.map((line) => Array.from(line))).toEqual(args.expectedFirst);
    expect(doc.layer(5).lines.map((line) => Array.from(line))).toEqual(args.expectedSecond);
  });
});

import { describe, expect, it } from "vitest";

import { Document } from "../../src/model/document";
import { LineCollection } from "../../src/model/line-collection";
import { lswap } from "../../src/ops/layerops";
import { random, setSeed } from "../../src/rng";

describe("lswap", () => {
  it.each([
    { first: 7, second: 2, missing: 7 },
    { first: 2, second: 11, missing: 11 },
    { first: 7, second: 11, missing: 7 },
  ])("reports layer $missing as missing when swapping $first and $second", ({ first, second, missing }) => {
    const doc = new Document();
    doc.add(new LineCollection([[0, 0, 1, 1]]), 2);

    expect(() => lswap(doc, first, second)).toThrow(new RegExp(`^layer ${missing} does not exist$`));
  });

  const a = [0, 0, 1, 1];
  const b = [2, 0, 3, 1];
  const c = [4, 0, 5, 1];
  const d = [0, 2, 1, 3];
  const e = [2, 2, 3, 3];
  const f = [4, 2, 5, 3];

  it.each([
    { layer: 2, tieAt: 1, expectedFirst: [a, c, e], expectedSecond: [b, d, f] },
    { layer: 5, tieAt: 4, expectedFirst: [c, e], expectedSecond: [a, b, d, f] },
  ])("keeps a path in layer $layer when its draw equals the swap probability", ({ tieAt, expectedFirst, expectedSecond }) => {
    const doc = new Document();
    doc.add(new LineCollection([a, b, c]), 2);
    doc.add(new LineCollection([d, e, f]), 5);

    // Draws for b and e are below both thresholds; draws for c and f are above both.
    setSeed(24);
    const prob = Array.from({ length: tieAt }, random)[tieAt - 1];
    setSeed(24);

    lswap(doc, 2, 5, { prob });

    expect(doc.layer(2).lines.map((line) => Array.from(line))).toEqual(expectedFirst);
    expect(doc.layer(5).lines.map((line) => Array.from(line))).toEqual(expectedSecond);
  });
});

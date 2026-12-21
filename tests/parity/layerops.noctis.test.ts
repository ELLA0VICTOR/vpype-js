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

  it("rejects a missing second layer before drawing randomness for a probabilistic swap", () => {
    const doc = new Document();
    doc.add(new LineCollection([a, b]), 2);

    setSeed(24);
    const expectedNextDraw = random();
    setSeed(24);

    expect(() => lswap(doc, 2, 11, { prob: 1 })).toThrow(/^layer 11 does not exist$/);
    expect(random()).toBe(expectedNextDraw);
    expect(doc.ids()).toEqual([2]);
    expect(doc.layer(2).lines.map((line) => Array.from(line))).toEqual([a, b]);
  });

  it("swaps paths but keeps metadata on the original layer IDs with noProp", () => {
    const doc = new Document();
    doc.add(new LineCollection([a, b]), 2);
    doc.add(new LineCollection([d]), 5);
    doc.layer(2).setProperty("vp_name", "first");
    doc.layer(5).setProperty("vp_name", "second");

    lswap(doc, 2, 5, { noProp: true });

    expect(doc.layer(2).lines.map((line) => Array.from(line))).toEqual([d]);
    expect(doc.layer(5).lines.map((line) => Array.from(line))).toEqual([a, b]);
    expect(doc.layer(2).property("vp_name")).toBe("first");
    expect(doc.layer(5).property("vp_name")).toBe("second");
  });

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

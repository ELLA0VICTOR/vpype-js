import { describe, expect, it } from "vitest";

import { LineCollection } from "../../src/model/line-collection";
import { reloop } from "../../src/ops/reloop";
import { setSeed } from "../../src/rng";
import { linePoints } from "../../src/types";

describe("reloop", () => {
  it("re-seams paths within the default 0.05 mm tolerance and leaves wider gaps open", () => {
    // At 96 CSS pixels per inch, 0.05 mm is about 0.189 px.
    const lines = new LineCollection([
      [0, 0, 4, 0, 4, 4, 0.1875, 0],
      [0, 0, 4, 0, 4, 4, 0.25, 0],
    ]);
    setSeed(42);

    expect(reloop(lines)).toBe(lines);
    expect(lines.lines.map(linePoints)).toEqual([
      [[4, 0], [4, 4], [0.09375, 0], [4, 0]],
      [[0, 0], [4, 0], [4, 4], [0.25, 0]],
    ]);
  });

  it("uses an explicit pixel tolerance, including an endpoint gap equal to it", () => {
    const lines = new LineCollection([[0, 0, 4, 0, 4, 4, 0.25, 0]]);
    setSeed(42);

    reloop(lines, { tolerance: 0.25 });

    expect(lines.lines.map(linePoints)).toEqual([
      [[4, 0], [4, 4], [0.125, 0], [4, 0]],
    ]);
  });

  it("honors zero tolerance by re-seaming only exactly closed paths", () => {
    const lines = new LineCollection([
      [0, 0, 4, 0, 4, 4, 0, 0],
      [0, 0, 4, 0, 4, 4, 0.125, 0],
    ]);
    setSeed(42);

    reloop(lines, { tolerance: 0 });

    expect(lines.lines.map(linePoints)).toEqual([
      [[4, 0], [4, 4], [0, 0], [4, 0]],
      [[0, 0], [4, 0], [4, 4], [0.125, 0]],
    ]);
  });
});

import { describe, expect, it } from "vitest";
import { LineCollection } from "../../src/model/line-collection";
import { lineshuffle } from "../../src/ops/simple";
import { setSeed } from "../../src/rng";
import { linePoints } from "../../src/types";

describe("lineshuffle", () => {
  it("shuffles paths in place without changing their coordinates or direction", () => {
    const lines = new LineCollection([
      [0, 0, 1, 2],
      [3, 4, 5, 6, 7, 8],
      [9, 10, 11, 12],
      [13, 14, 15, 16],
    ]);

    // Seed 42 gives Fisher–Yates swap indices 2, 0, 0: ABCD -> ABDC -> DBAC -> BDAC.
    setSeed(42);
    lineshuffle(lines);

    expect(lines.lines.map((line) => linePoints(line))).toEqual([
      [[3, 4], [5, 6], [7, 8]],
      [[13, 14], [15, 16]],
      [[0, 0], [1, 2]],
      [[9, 10], [11, 12]],
    ]);
  });

  it("returns the original collection when there is only one path to order", () => {
    const lines = new LineCollection([[2, 3, 5, 7]]);

    expect(lineshuffle(lines)).toBe(lines);
    expect(lines.lines.map((line) => linePoints(line))).toEqual([[[2, 3], [5, 7]]]);
  });
});

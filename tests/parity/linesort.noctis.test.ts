import { describe, expect, it, vi } from "vitest";

import { LineIndex } from "../../src/line-index";
import { LineCollection } from "../../src/model/line-collection";
import { linesort } from "../../src/ops/linesort";

const coordinates = (lines: LineCollection): number[][] => lines.lines.map((line) => [...line]);

function twoOptInput(): LineCollection {
  return new LineCollection([
    [1, 0, 4, 0],
    [5, 0, 2, 0],
    [9, 0, 6, 0],
  ]);
}

describe("linesort", () => {
  it("reverses the second of two strokes by default when its end is closer", () => {
    const input = new LineCollection([
      [0, 0, 2, 0],
      [7, 0, 4, 1, 2, 0],
    ]);

    const sorted = linesort(input);

    expect(coordinates(sorted)).toEqual([
      [0, 0, 2, 0],
      [2, 0, 4, 1, 7, 0],
    ]);
    expect(sorted.penUpLength()[0]).toBe(0);
  });

  it("keeps the second stroke's direction when flipping is disabled", () => {
    const input = new LineCollection([
      [0, 0, 2, 0],
      [7, 0, 4, 1, 2, 0],
    ]);

    const sorted = linesort(input, { flip: false });

    expect(coordinates(sorted)).toEqual([
      [0, 0, 2, 0],
      [7, 0, 4, 1, 2, 0],
    ]);
    expect(sorted.penUpLength()[0]).toBe(5);
  });

  it("keeps the greedy order when the original order has equal pen-up travel", () => {
    const input = new LineCollection([
      [-1, 0, 0, 0],
      [5, 0, 3, 0],
      [2, 0, 1, 0],
    ]);

    const sorted = linesort(input, { flip: false });

    // The original gaps are 5 + 1; choosing the nearer start gives 2 + 4.
    expect(input.penUpLength()[0]).toBe(6);
    expect(coordinates(sorted)).toEqual([
      [-1, 0, 0, 0],
      [2, 0, 1, 0],
      [5, 0, 3, 0],
    ]);
    expect(sorted.penUpLength()[0]).toBe(6);
  });

  it("visits each stroke once even when the closest endpoint belongs to a consumed stroke", () => {
    const input = new LineCollection([
      [0, 0, 1, 0],
      [8, 0, 9, 0],
      [2, 0, 3, 0],
      [7, 0, 5, 0],
    ]);

    const sorted = linesort(input);

    // After reaching x=3 and x=7, the zero-distance endpoint is already consumed.
    expect(coordinates(sorted)).toEqual([
      [0, 0, 1, 0],
      [2, 0, 3, 0],
      [5, 0, 7, 0],
      [8, 0, 9, 0],
    ]);
    expect(sorted.penUpLength()[0]).toBe(4); // Gaps of 1, 2, and 1.
  });

  it("continues sorting when a stale nearest match has already been consumed", () => {
    const input = new LineCollection([
      [0, 0, 1, 0],
      [6, 0, 7, 0],
      [2, 0, 3, 0],
    ]);
    const realFindNearest = LineIndex.prototype.findNearest;
    const findNearest = vi.spyOn(LineIndex.prototype, "findNearest");

    try {
      // Real queries exclude consumed lines. Replay one match so the real pop
      // returns its documented null result for an already-consumed index.
      findNearest.mockImplementationOnce(function (this: LineIndex, x, y) {
        const match = realFindNearest.call(this, x, y);
        findNearest.mockReturnValueOnce(match);
        return match;
      });

      const sorted = linesort(input);

      expect(coordinates(sorted)).toEqual([
        [0, 0, 1, 0],
        [2, 0, 3, 0],
        [6, 0, 7, 0],
      ]);
      expect(sorted.penUpLength()[0]).toBe(4); // Gaps of 1 and 3.
    } finally {
      findNearest.mockRestore();
    }
  });

  it("uses only greedy sorting unless two-opt is requested", () => {
    const sorted = linesort(twoOptInput());

    // The nearest endpoints after the first stroke are x=5 and then x=6.
    expect(coordinates(sorted)).toEqual([
      [1, 0, 4, 0],
      [5, 0, 2, 0],
      [6, 0, 9, 0],
    ]);
    expect(sorted.penUpLength()[0]).toBe(5);
  });

  it("stops after one two-opt pass when passes is 1", () => {
    const sorted = linesort(twoOptInput(), { twoOpt: true, passes: 1 });

    // Reversing the middle stroke reduces its two neighboring gaps to 2 and 1.
    expect(coordinates(sorted)).toEqual([
      [1, 0, 4, 0],
      [2, 0, 5, 0],
      [6, 0, 9, 0],
    ]);
    expect(sorted.penUpLength()[0]).toBe(3);
  });

  it("allows the second improving two-opt pass with the default pass limit", () => {
    const sorted = linesort(twoOptInput(), { twoOpt: true });

    // Reversing the first stroke on the second pass shortens the first gap to 1.
    expect(coordinates(sorted)).toEqual([
      [4, 0, 1, 0],
      [2, 0, 5, 0],
      [6, 0, 9, 0],
    ]);
    expect(sorted.penUpLength()[0]).toBe(2);
  });
});

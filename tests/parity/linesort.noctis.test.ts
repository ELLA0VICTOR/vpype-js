import { describe, expect, it } from "vitest";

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

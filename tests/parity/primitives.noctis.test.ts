import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

import { arc } from "../../src/primitives";

function expectCoordinates(actual: Float64Array, expected: number[]): void {
  expect(actual).toHaveLength(expected.length);
  expected.forEach((coordinate, index) => {
    expect(actual[index], `coordinate ${index}`).toBeCloseTo(coordinate, 12);
  });
}

describe("arc", () => {
  it.each([810, -630])("normalizes a stop angle of %i degrees to 90 degrees", (stop) => {
    // Bound the real call: an angle update in the wrong direction never terminates.
    const path = runInNewContext(
      "draw()",
      { draw: () => arc(0, 0, 2, 1, 0, stop, 2) },
      { timeout: 1000 }
    ) as ReturnType<typeof arc>;

    // A quarter turn sampled at 0°, 30°, 60°, and 90°.
    expectCoordinates(path, [2, 0, Math.sqrt(3), -0.5, 1, -Math.sqrt(3) / 2, 0, -1]);
  });

  it("sweeps counter-clockwise through an exact east point when the stop precedes the start", () => {
    const path = arc(3, 0, 2, 1, 270, 90, 2);

    // The forward half turn samples 270°, 315°, 360°, 405°, and 450°.
    const diagonalX = 3 + Math.SQRT2;
    expectCoordinates(path, [3, 1, diagonalX, Math.SQRT1_2, 5, 0, diagonalX, -Math.SQRT1_2, 3, -1]);
    expect(Array.from(path.slice(4, 6))).toEqual([5, 0]);
  });

  it("traces the left half of a translated ellipse from top to bottom", () => {
    const path = arc(4, -3, 2, 1, 90, 270, 2);

    // The half turn samples 90°, 135°, 180°, 225°, and 270°.
    const diagonalX = 4 - Math.SQRT2;
    expectCoordinates(path, [
      4, -4, diagonalX, -3 - Math.SQRT1_2, 2, -3, diagonalX, -3 + Math.SQRT1_2, 4, -2,
    ]);
  });

  it("rejects equal angles with the exact error message", () => {
    expect(() => arc(0, 0, 2, 1, 90, 90, 2)).toThrow(
      /^start and stop angles must have different values$/
    );
  });
});

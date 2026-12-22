import { describe, expect, it } from "vitest";

import { scaleFactorX } from "../../src/svg/transform";

describe("scaleFactorX", () => {
  it("returns the length of the transformed x-axis unit segment", () => {
    // (0, 0) maps to (10, -8) and (1, 0) to (7, -4), a 3-4-5 triangle.
    expect(scaleFactorX([-3, 4, 7, 2, 10, -8])).toBe(5);
  });

  it("returns one for a pure translation", () => {
    expect(scaleFactorX([1, 0, 0, 1, 10, -8])).toBe(1);
  });

  it("returns zero when the x-axis collapses but the y-axis does not", () => {
    expect(scaleFactorX([0, 0, 0, 3, 10, -8])).toBe(0);
  });
});

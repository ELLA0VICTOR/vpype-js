import { describe, expect, it } from "vitest";

import { parseTransform } from "../../src/svg/transform";

describe("parseTransform", () => {
  it.each([undefined, ""])("returns the identity for an absent or empty transform (%j)", (input) => {
    expect(parseTransform(input)).toEqual([1, 0, 0, 1, 0, 0]);
  });

  it("preserves all six coefficients of an SVG matrix in order", () => {
    expect(parseTransform("matrix(2, 3, -4, 5, 6, -7)")).toEqual([2, 3, -4, 5, 6, -7]);
  });

  it("ignores whitespace at the edges of a matrix argument list", () => {
    expect(parseTransform("matrix( 2 3 -4 5 6 -7 )")).toEqual([2, 3, -4, 5, 6, -7]);
  });

  it("accepts runs of whitespace and comma-whitespace between matrix coefficients", () => {
    expect(parseTransform("matrix(2,\t 3  -4,\n5,\t6   -7)")).toEqual([2, 3, -4, 5, 6, -7]);
  });

  it.each(["matrix(2 3 4 5 6)", "matrix(2 3 4 5 6 7 8)"])(
    "skips %s without discarding the surrounding transforms",
    (invalidMatrix) => {
      expect(parseTransform(`translate(8 -3) ${invalidMatrix} scale(2 4)`)).toEqual([
        2, 0, 0, 4, 8, -3,
      ]);
    }
  );

  it("rotates about the origin when only the angle is supplied", () => {
    const cos90 = Math.cos(Math.PI / 2); // Floating-point representation of cos(90°).

    expect(parseTransform("rotate(90)")).toEqual([cos90, 1, -1, cos90, 0, 0]);
  });

  it("skews x by y times the tangent of the angle in degrees", () => {
    const [a, b, c, d, e, f] = parseTransform("skewX(30)");

    expect([a, b, d, e, f]).toEqual([1, 0, 1, 0, 0]);
    expect(c).toBeCloseTo(1 / Math.sqrt(3), 12); // tan(30°)
  });

  it("skews y by x times the tangent of the angle in degrees", () => {
    const [a, b, c, d, e, f] = parseTransform("skewY(-60)");

    expect([a, c, d, e, f]).toEqual([1, 0, 1, 0, 0]);
    expect(b).toBeCloseTo(-Math.sqrt(3), 12); // tan(-60°)
  });
});

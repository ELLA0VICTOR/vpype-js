import { describe, expect, it } from "vitest";
import { quadPoint, type PathSegment } from "../../src/svg/path";

const segment: Extract<PathSegment, { type: "quad" }> = {
  type: "quad",
  x0: 4,
  y0: 8,
  cx: 12,
  cy: 24,
  x: 28,
  y: 16,
};

describe("quadPoint", () => {
  it("returns the start point at t = 0", () => {
    expect(quadPoint(segment, 0)).toEqual([4, 8]);
  });

  it("returns the end point at t = 1", () => {
    expect(quadPoint(segment, 1)).toEqual([28, 16]);
  });

  it("evaluates both coordinates at t = 1/4", () => {
    // De Casteljau: interpolate a quarter of the way along the two control
    // edges to (6, 12) and (16, 22), then a quarter between those points.
    expect(quadPoint(segment, 1 / 4)).toEqual([8.5, 14.5]);
  });
});

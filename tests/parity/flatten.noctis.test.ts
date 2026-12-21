import { describe, expect, it } from "vitest";

import { flattenPath } from "../../src/svg/flatten";
import type { PathSegment } from "../../src/svg/path";

describe("flattenPath", () => {
  it("returns no polylines for an empty path", () => {
    expect(flattenPath([], 1)).toStrictEqual([]);
  });

  it("treats a zero-length segment array as empty even if its iterator yields a segment", () => {
    const segments: PathSegment[] = [];
    const move: PathSegment = { type: "move", x: 2, y: 3 };
    segments[Symbol.iterator] = () => [move].values();

    expect(flattenPath(segments, 1)).toStrictEqual([]);
  });

  it("starts a new polyline at each move without flushing an empty one", () => {
    const segments: PathSegment[] = [
      { type: "move", x: 2, y: 3 },
      { type: "line", x0: 2, y0: 3, x: 7, y: 3 },
      { type: "move", x: 11, y: 13 },
    ];

    expect(flattenPath(segments, 1)).toStrictEqual([
      new Float64Array([2, 3, 7, 3]),
      new Float64Array([11, 13]),
    ]);
  });

  it("includes a standalone line's start and skips a zero-length continuation", () => {
    const segments: PathSegment[] = [
      { type: "line", x0: 2, y0: 3, x: 8, y: 3 },
      { type: "line", x0: 8, y0: 3, x: 8, y: 3 },
      { type: "close", x0: 8, y0: 3, x: 2, y: 3 },
    ];

    expect(flattenPath(segments, 1)).toStrictEqual([new Float64Array([2, 3, 8, 3, 2, 3])]);
  });

  it("passes through a polyline's points without quantization", () => {
    const segments: PathSegment[] = [
      { type: "points", points: new Float64Array([2, 3, 5, 9, 8, 4]), closed: false },
    ];

    expect(flattenPath(segments, 20)).toStrictEqual([new Float64Array([2, 3, 5, 9, 8, 4])]);
  });

  it("returns no polylines when a points segment contributes no coordinates", () => {
    const segments: PathSegment[] = [
      { type: "points", points: new Float64Array(0), closed: false },
    ];

    expect(flattenPath(segments, 1)).toStrictEqual([]);
  });

  it("omits only the shared first point when appending polyline points", () => {
    const segments: PathSegment[] = [
      { type: "move", x: 2, y: 3 },
      { type: "points", points: new Float64Array([2, 3, 5, 9, 8, 4]), closed: false },
    ];

    expect(flattenPath(segments, 20)).toStrictEqual([new Float64Array([2, 3, 5, 9, 8, 4])]);
  });

  it("appends quadratic samples without repeating the preceding line's endpoint", () => {
    const segments: PathSegment[] = [
      { type: "move", x: -2, y: 2 },
      { type: "line", x0: -2, y0: 2, x: 1, y: 2 },
      { type: "quad", x0: 1, y0: 2, cx: 5, cy: 4, x: 9, y: 2 },
    ];

    // Quantization 4 samples this quadratic at t = 0, 1/2, and 1.
    expect(flattenPath(segments, 4)).toStrictEqual([new Float64Array([-2, 2, 1, 2, 5, 3, 9, 2])]);
  });

  it("keeps every sample of a standalone quadratic unless simplification is requested", () => {
    const segments: PathSegment[] = [
      { type: "quad", x0: 1, y0: 2, cx: 5, cy: 4, x: 9, y: 2 },
    ];

    // The length is strictly above the chord (8) and below the control polygon
    // length (< 12), so quantization 4 gives samples at t = 0, 1/2, and 1.
    expect(flattenPath(segments, 4)).toStrictEqual([new Float64Array([1, 2, 5, 3, 9, 2])]);
    // The midpoint is only one unit from the chord, within the tolerance of 4.
    expect(flattenPath(segments, 4, true)).toStrictEqual([new Float64Array([1, 2, 9, 2])]);
  });
});

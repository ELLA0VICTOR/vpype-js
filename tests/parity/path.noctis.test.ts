import { describe, expect, it } from "vitest";

import { segmentLength } from "../../src/svg/path";

describe("segmentLength", () => {
  it("measures the Euclidean distance between line endpoints", () => {
    // The endpoints differ by 3 horizontally and 4 vertically.
    expect(segmentLength({ type: "line", x0: 2, y0: 3, x: 5, y: 7 })).toBe(5);
  });

  it("measures the straight closing edge back to the subpath start", () => {
    // The closing edge spans 6 horizontally and 8 vertically.
    expect(segmentLength({ type: "close", x0: 10, y0: 13, x: 4, y: 5 })).toBe(10);
  });

  it("counts both legs of a quadratic Bézier that doubles back", () => {
    // The curve runs horizontally from x = 2 to x = 6 at t = 1/2, then back to x = 2.
    expect(segmentLength({ type: "quad", x0: 2, y0: 3, cx: 10, cy: 3, x: 2, y: 3 })).toBe(8);
  });

  it("returns zero for a move that draws no edge", () => {
    expect(segmentLength({ type: "move", x: 5, y: 7 })).toBe(0);
  });
});

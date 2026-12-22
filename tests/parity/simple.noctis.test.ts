import { describe, expect, it } from "vitest";

import { LineCollection } from "../../src/model/line-collection";
import { circlecrop } from "../../src/ops/simple";
import { linePoints } from "../../src/types";

describe("circlecrop default quantization", () => {
  // The documented 0.1 mm step at 96 px/in gives four sides for this radius:
  // ceil((2π × 3/16 px) / (0.1 mm × 96 px/in / 25.4 mm/in)) = 4.
  const radius = 3 / 16;

  it("discards a segment inside the circle but outside the four-sided crop", () => {
    // For this diamond, |x| + |y| must be at most the radius.
    const lines = new LineCollection([[3 / 32, 1 / 8, 7 / 64, 1 / 8]]);

    expect(circlecrop(lines, 0, 0, radius).lines).toEqual([]);
  });

  it("keeps a segment in the part of the diamond that a triangle would miss", () => {
    // A three-sided approximation starts on the right and reaches only -r/2 on the left.
    const lines = new LineCollection([[-1 / 8, 1 / 32, -7 / 64, 1 / 32]]);

    expect(circlecrop(lines, 0, 0, radius).lines.map(linePoints)).toEqual([
      [
        [-1 / 8, 1 / 32],
        [-7 / 64, 1 / 32],
      ],
    ]);
  });
});

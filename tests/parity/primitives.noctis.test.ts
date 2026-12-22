import { describe, expect, it } from "vitest";

import { ellipse } from "../../src/primitives";

describe("ellipse", () => {
  it("traces a closed, counter-clockwise path with the given center and half-axes", () => {
    // Quantization 7 gives four segments (ceil(2π × 4 / 7)), one per quadrant.
    expect(ellipse(20, -10, 4, 2, 7)).toEqual(
      new Float64Array([
        24, -10, // east
        20, -12, // north
        16, -10, // west
        20, -8, // south
        24, -10, // closes at east
      ])
    );
  });

  it("uses a quantization of 0.1 when omitted", () => {
    // A major radius of 1/16 gives four segments and five coordinate pairs.
    expect(ellipse(0, 0, 1 / 16, 1 / 32)).toHaveLength(10);
  });
});

import { describe, expect, it } from "vitest";

import { asLine } from "../../src/types";

describe("asLine", () => {
  it("converts an empty array without reading a first coordinate", () => {
    class EmptyLine extends Array<number> {
      // An inherited index does not count toward the array's length.
      get 0(): number {
        throw new Error("An empty line has no first coordinate");
      }
    }

    expect(asLine(new EmptyLine())).toStrictEqual(new Float64Array(0));
  });

  it("preserves the order of a flat array with complete coordinate pairs", () => {
    expect(asLine([3.5, -2, -7.25, 4])).toStrictEqual(new Float64Array([3.5, -2, -7.25, 4]));
  });

  it("rejects a flat array with an unpaired coordinate", () => {
    expect(() => asLine([3.5, -2, -7.25])).toThrow(/^flat line array must have even length$/);
  });

  it("interleaves coordinates from point tuples in input order", () => {
    expect(asLine([[3.5, -2], [-7.25, 4]])).toStrictEqual(new Float64Array([3.5, -2, -7.25, 4]));
  });

  it("interleaves x and y from every point object in input order", () => {
    const points = [
      { x: 3.5, y: -2 },
      { x: -7.25, y: 4 },
      { x: 9, y: 0.125 },
    ];

    expect(asLine(points)).toStrictEqual(new Float64Array([3.5, -2, -7.25, 4, 9, 0.125]));
  });
});

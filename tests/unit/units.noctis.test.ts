import { describe, expect, it } from "vitest";

import { asLine, pointCount, type Line } from "../../src/types";
import { union } from "../../src/units";

describe("union", () => {
  const hasAtLeastTwoPoints = (line: Line) => pointCount(line) >= 2;
  const startsOnYAxis = (line: Line) => line[0] === 0;

  it("returns true when every predicate accepts the line", () => {
    const line = asLine([0, 1, 3, 5]);

    expect(union(line, [hasAtLeastTwoPoints, startsOnYAxis])).toBe(true);
  });

  it("returns false when a later predicate rejects the line", () => {
    const line = asLine([2, 1, 3, 5]);

    expect(union(line, [hasAtLeastTwoPoints, startsOnYAxis])).toBe(false);
  });

  it("returns true when there are no predicates to reject the line", () => {
    const line = asLine([2, 1, 3, 5]);

    expect(union(line, [])).toBe(true);
  });
});

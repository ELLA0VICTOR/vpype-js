import { describe, expect, it } from "vitest";

import { multiply, type Matrix } from "../../src/svg/transform";

describe("multiply", () => {
  const first: Matrix = [2, 3, 1, 4, 5, -2];
  const second: Matrix = [3, -1, 2, 4, -2, 1];

  it("applies the right-hand transform first, including both off-diagonal terms", () => {
    // Start with (u, v) = (3x + 2y - 2, -x + 4y + 1).
    // Then (2u + v + 5, 3u + 4v - 2) simplifies to (5x + 8y + 2, 5x + 22y - 4).
    expect(multiply(first, second)).toEqual([5, 5, 8, 22, 2, -4]);
  });

  it("produces a different transform when the operands are reversed", () => {
    // Start with (u, v) = (2x + y + 5, 3x + 4y - 2).
    // Then (3u + 2v - 2, -u + 4v + 1) simplifies to (12x + 11y + 9, 10x + 15y - 12).
    expect(multiply(second, first)).toEqual([12, 10, 11, 15, 9, -12]);
  });
});

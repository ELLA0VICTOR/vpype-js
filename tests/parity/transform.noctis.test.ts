import { describe, expect, it } from "vitest";
import { isIdentity, type Matrix } from "../../src/svg/transform";

const nonIdentityCases: { name: string; matrix: Matrix }[] = [
  { name: "x scaling", matrix: [2, 0, 0, 1, 0, 0] },
  { name: "y shear", matrix: [1, 0.5, 0, 1, 0, 0] },
  { name: "x shear", matrix: [1, 0, -0.5, 1, 0, 0] },
  { name: "y scaling", matrix: [1, 0, 0, 2, 0, 0] },
  { name: "x translation", matrix: [1, 0, 0, 1, 3, 0] },
  { name: "y translation", matrix: [1, 0, 0, 1, 0, -3] },
];

describe("isIdentity", () => {
  it("returns true for a matrix that leaves both coordinates unchanged", () => {
    expect(isIdentity([1, 0, 0, 1, 0, 0])).toBe(true);
  });

  it.each(nonIdentityCases)("returns false for $name alone", ({ matrix }) => {
    expect(isIdentity(matrix)).toBe(false);
  });
});

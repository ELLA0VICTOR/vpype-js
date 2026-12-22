import { describe, expect, it } from "vitest";
import { viewboxTransform } from "../../src/svg/transform";

describe("viewboxTransform", () => {
  const viewBox: [number, number, number, number] = [3, -4, 40, 20];

  it.each([
    ["width", 0, 20],
    ["height", 40, 0],
  ] as const)("returns the identity when only the viewBox %s is zero", (_, width, height) => {
    expect(viewboxTransform([3, -4, width, height], 160, 60)).toEqual([1, 0, 0, 1, 0, 0]);
  });

  it("scales each axis independently without alignment for preserveAspectRatio none", () => {
    // Scale by 4 horizontally and 3 vertically, mapping the viewBox origin to (0, 0).
    expect(viewboxTransform(viewBox, 160, 60, "none")).toEqual([4, 0, 0, 3, -12, 12]);
  });

  it.each([
    ["surrounding whitespace", "\t xMaxYMax slice \n"],
    ["a run of whitespace between tokens", "xMaxYMax \t slice"],
  ])("parses preserveAspectRatio with %s", (_, preserveAspectRatio) => {
    // Slice scales by 4; YMax aligns the bottom of the 80-unit viewBox with the 60-unit viewport.
    expect(viewboxTransform(viewBox, 160, 60, preserveAspectRatio)).toEqual([4, 0, 0, 4, -12, -4]);
  });

  it("centers the fitted viewBox on either axis when preserveAspectRatio is omitted", () => {
    // At scale 3, the 120 × 60 viewBox leaves 40 spare units on one axis.
    expect(viewboxTransform(viewBox, 160, 60)).toEqual([3, 0, 0, 3, 11, 12]);
    expect(viewboxTransform(viewBox, 120, 100)).toEqual([3, 0, 0, 3, -9, 32]);
  });

  it.each([
    // meet fits the height at scale 3, leaving 40 units of space horizontally.
    ["xMaxYMax", [3, 0, 0, 3, 31, 12]],
    ["xMinYMin meet", [3, 0, 0, 3, -9, 12]],
    // slice fills the width at scale 4, overflowing the height by 20 units.
    ["xMaxYMax slice", [4, 0, 0, 4, -12, -4]],
    ["xMinYMin slice", [4, 0, 0, 4, -12, 16]],
  ])("positions the viewBox for preserveAspectRatio %s", (preserveAspectRatio, expected) => {
    expect(viewboxTransform(viewBox, 160, 60, preserveAspectRatio)).toEqual(expected);
  });
});

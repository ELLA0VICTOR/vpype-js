import { describe, expect, it } from "vitest";
import { viewboxTransform } from "../../src/svg/transform";

describe("viewboxTransform", () => {
  const viewBox: [number, number, number, number] = [3, -4, 40, 20];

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

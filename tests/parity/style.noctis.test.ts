import { describe, expect, it } from "vitest";
import { parseSvgLength } from "../../src/svg/style";

describe("parseSvgLength", () => {
  // svgelements uses 96 px per inch, rounded mm and q factors,
  // 1.3333 px per point, and 16 px per pica.
  const cases: [string, number][] = [
    ["2.5in", 240],
    ["2.5mm", 9.448824],
    ["2.5q", 2.3622048],
    ["3pt", 3.9999],
    ["1.5pc", 24],
  ];

  it.each(cases)("converts %s to %s px", (input, expected) => {
    expect(parseSvgLength(input)).toBe(expected);
  });
});

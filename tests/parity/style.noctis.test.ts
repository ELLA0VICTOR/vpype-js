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

  const pixelCases: [string, number][] = [
    ["12.5px", 12.5],
    [" \t12.5px \n", 12.5],
    ["1.25e2", 125],
    ["+1.25e+2PX", 125],
    ["2.5e-02px", 0.025],
  ];

  it.each(pixelCases)("parses %j as %s px", (input, expected) => {
    expect(parseSvgLength(input)).toBe(expected);
  });

  it.each(["x12px", "12px!", "1.2.3px"])("rejects malformed length %j", (input) => {
    expect(parseSvgLength(input)).toBeUndefined();
  });
});

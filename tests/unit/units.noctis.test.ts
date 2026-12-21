import { describe, expect, it } from "vitest";

import { formatLength } from "../../src/units";

describe("formatLength edge cases", () => {
  it("uses the first unit in each system when all scaled lengths are zero", () => {
    expect(formatLength(0, "metric")).toBe("0mm");
    expect(formatLength(0, "imperial")).toBe("0in");
  });

  it("picks the first zero-valued unit when larger units underflow", () => {
    // There are 96 CSS pixels per inch. This is one minimum positive double
    // in inches, but even the next unit, feet, rounds to zero.
    expect(formatLength(96 * Number.MIN_VALUE, "imperial")).toBe("0ft");
  });

  it("switches to three decimal places at exactly one tenth of a unit", () => {
    expect(formatLength(0.09999, "px", false)).toBe("0.09999px");
    expect(formatLength(0.1, "px", false)).toBe("0.100px");
    expect(formatLength(0.10001, "px", false)).toBe("0.100px");
  });

  it("reports the exact error for an unknown unit or system", () => {
    expect(() => formatLength(96, "parsec")).toThrow(new Error("unknown unit 'parsec'"));
  });
});

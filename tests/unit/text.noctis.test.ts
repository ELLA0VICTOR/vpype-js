import { describe, expect, it } from "vitest";

import { loadFont } from "../../src/fonts";
import { textLine, type TextLineOptions } from "../../src/text";

describe("textLine", () => {
  it("adds character spacing to the glyph advance", async () => {
    const font = await loadFont("futural");
    const line = textLine("--", font, { size: font.maxHeight, spacing: 5 });

    // The hyphen spans x = -9 to 9 with bearings -13 and 13. At unit
    // scale, the first stroke starts at 4 and the second advances by 26 + 5.
    expect(Array.from(line, (stroke) => Array.from(stroke))).toEqual([
      [4, 0, 22, 0],
      [35, 0, 53, 0],
    ]);
  });

  it("reports the unsupported alignment value in the error", async () => {
    const font = await loadFont("futural");
    // Bypass the TypeScript union to exercise invalid input at runtime.
    const align = "justify" as TextLineOptions["align"];

    expect(() => textLine("-", font, { align })).toThrowError(
      new Error("unknown value for align ('justify')")
    );
  });
});

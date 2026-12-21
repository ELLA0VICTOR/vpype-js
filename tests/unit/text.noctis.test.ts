import { describe, expect, it } from "vitest";

import { loadFont } from "../../src/fonts";
import { textBlock, type TextBlockOptions } from "../../src/text";

describe("textBlock layout", () => {
  it.each([
    { align: "left", first: [0, 9], second: [0, 18] },
    { align: "right", first: [31, 40], second: [22, 40] },
    { align: "center", first: [15.5, 24.5], second: [11, 29] },
  ] as const)("aligns each line independently to the $align", async ({ align, first, second }) => {
    const font = await loadFont("futural");
    // At size 16, each underscore is a 9-unit stroke with no side bearings.
    const block = textBlock("_\n__", 40, font, { size: 16, align });

    expect(Array.from(block, (stroke) => Array.from(stroke))).toEqual([
      [first[0], 8, first[1], 8],
      [second[0], 24, second[0] + 9, 24],
      [second[0] + 9, 24, second[1], 24],
    ]);
  });

  it.each([
    { mode: "by default", options: {}, start: 34, end: 52 },
    { mode: "when disabled", options: { justify: false }, start: 34, end: 52 },
    { mode: "when enabled", options: { justify: true }, start: 42, end: 60 },
  ])("lays out a soft wrap and paragraph endings $mode", async ({ options, start, end }) => {
    const font = await loadFont("futural");
    // At size 32, futural has 18-unit underscores and 16-unit spaces.
    // Two words occupy 52 units; a third cannot fit in 60. Only the soft
    // wrap on the middle line can stretch its internal space by 8 units.
    const block = textBlock("_ _\n_ _ _ _", 60, font, { size: 32, ...options });

    expect(Array.from(block, (stroke) => Array.from(stroke))).toEqual([
      [0, 16, 18, 16],
      [34, 16, 52, 16],
      [0, 48, 18, 48],
      [start, 48, end, 48],
      [0, 80, 18, 80],
      [34, 80, 52, 80],
    ]);
  });

  it("keeps a fresh block independent of edits to an earlier render", async () => {
    const font = await loadFont("futural");
    // At size 32, the 18-unit underscore ends at the right edge of the block.
    const options = { size: 32, align: "right" } as const;
    const first = textBlock("_", 40, font, options);
    expect(Array.from(first.at(0))).toEqual([22, 16, 40, 16]);

    first.translate(3, -4);
    const second = textBlock("_", 40, font, options);

    expect(Array.from(first.at(0))).toEqual([25, 12, 43, 12]);
    expect(Array.from(second.at(0))).toEqual([22, 16, 40, 16]);
  });

  it("preserves all three vertices of each stroke across a blank line", async () => {
    const font = await loadFont("futural");
    // At half the font's native height, '<' is 8 units wide and spans y=-4.5 to 4.5.
    // The blank line leaves two 24-unit line advances between the strokes.
    const block = textBlock("<\n\n<", 30, font, { size: 16, align: "right", lineSpacing: 1.5 });

    expect(Array.from(block, (stroke) => Array.from(stroke))).toEqual([
      [30, -4.5, 22, 0, 30, 4.5],
      [30, 43.5, 22, 48, 30, 52.5],
    ]);
  });

  it("reports the unrecognized alignment value", async () => {
    const font = await loadFont("futural");
    // JavaScript callers can pass values outside the TypeScript union.
    const align = "justify" as TextBlockOptions["align"];

    expect(() => textBlock("_", 40, font, { align })).toThrow(
      new Error("unknown value for align ('justify')")
    );
  });
});

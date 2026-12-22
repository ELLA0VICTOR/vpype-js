import { describe, expect, it } from "vitest";

import { shapeToSegments } from "../../src/svg/shapes";
import { IDENTITY } from "../../src/svg/transform";
import { parseSvgXml } from "../../src/svg/xml";

function convertShape(markup: string) {
  const { children } = parseSvgXml(`<svg>${markup}</svg>`);
  return shapeToSegments(children[0], IDENTITY);
}

describe("shapeToSegments", () => {
  describe("paths", () => {
    it.each(['<path/>', '<path d=""/>', '<path d="   "/>'])(
      "returns null for %s",
      (markup) => {
        expect(convertShape(markup)).toBeNull();
      }
    );

    it("returns the segments of a nonempty path", () => {
      expect(convertShape('<path d="M 2 3 L 7 11"/>')).toEqual([
        { type: "move", x: 2, y: 3 },
        { type: "line", x0: 2, y0: 3, x: 7, y: 11 },
      ]);
    });
  });

  describe("rectangles", () => {
    it.each([
      [0, 10],
      [-1, 10],
      [12, 0],
      [12, -1],
    ])("returns null for width %i and height %i", (width, height) => {
      expect(convertShape(`<rect width="${width}" height="${height}"/>`)).toBeNull();
    });

    it("uses square corners when both radii are omitted", () => {
      expect(convertShape('<rect x="3" y="5" width="12" height="10"/>')).toEqual([
        { type: "move", x: 3, y: 5 },
        { type: "line", x0: 3, y0: 5, x: 15, y: 5 },
        { type: "line", x0: 15, y0: 5, x: 15, y: 15 },
        { type: "line", x0: 15, y0: 15, x: 3, y: 15 },
        { type: "close", x0: 3, y0: 15, x: 3, y: 5 },
      ]);
    });

    it.each(["rx", "ry"])("uses %s for both radii when the other is omitted", (radius) => {
      const segments = convertShape(`<rect x="3" y="5" width="12" height="10" ${radius}="2"/>`);

      // The top-right corner starts two units before the right edge and ends two below the top.
      expect(segments?.[0]).toEqual({ type: "move", x: 5, y: 5 });
      expect(segments?.find((segment) => segment.type === "arc")).toMatchObject({
        type: "arc",
        rx: 2,
        ry: 2,
        x0: 13,
        y0: 5,
        x: 15,
        y: 7,
      });
    });

    it("clamps rx to half the width without changing ry", () => {
      const segments = convertShape('<rect x="3" y="5" width="8" height="14" rx="7" ry="3"/>');

      // A radius of four makes the two top corners meet at the horizontal midpoint.
      expect(segments?.[0]).toEqual({ type: "move", x: 7, y: 5 });
      expect(segments?.find((segment) => segment.type === "arc")).toMatchObject({
        type: "arc",
        rx: 4,
        ry: 3,
        x0: 7,
        y0: 5,
        x: 11,
        y: 8,
      });
    });
  });

  it("returns null for a non-shape element", () => {
    expect(convertShape('<g><rect width="12" height="10"/></g>')).toBeNull();
  });
});

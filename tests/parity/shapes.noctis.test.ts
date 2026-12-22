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

    it.each([
      ["both radii omitted", ""],
      ["only rx zero", ' rx="0" ry="2"'],
      ["only ry zero", ' rx="2" ry="0"'],
    ])("uses square corners with %s", (_case, radii) => {
      expect(convertShape(`<rect x="3" y="5" width="12" height="10"${radii}/>`)).toEqual([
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

    it("clamps ry to half the height without changing rx", () => {
      const segments = convertShape('<rect x="3" y="5" width="12" height="8" rx="2" ry="7"/>');

      // The top-right corner ends halfway down the right edge.
      expect(segments?.find((segment) => segment.type === "arc")).toMatchObject({
        type: "arc",
        rx: 2,
        ry: 4,
        x0: 13,
        y0: 5,
        x: 15,
        y: 9,
      });
    });

    it("rounds the bottom-right corner before following the bottom edge", () => {
      const segments = convertShape('<rect x="3" y="5" width="12" height="10" rx="2" ry="3"/>');

      expect(segments?.slice(3, 6)).toMatchObject([
        { type: "line", x0: 15, y0: 8, x: 15, y: 12 },
        { type: "arc", rx: 2, ry: 3, x0: 15, y0: 12, x: 13, y: 15 },
        { type: "line", x0: 13, y0: 15, x: 5, y: 15 },
      ]);
    });
  });

  describe("circles and ellipses", () => {
    it.each([
      [0, 3],
      [-1, 3],
      [4, 0],
      [4, -1],
    ])("returns null for an ellipse with rx %i and ry %i", (rx, ry) => {
      expect(convertShape(`<ellipse cx="10" cy="20" rx="${rx}" ry="${ry}"/>`)).toBeNull();
    });

    it.each([
      ["circle", '<circle cx="10" cy="20" r="4"/>', 4, 24, 16],
      ["ellipse", '<ellipse cx="10" cy="20" rx="4" ry="2"/>', 2, 22, 18],
    ])("traces a %s clockwise from the east in four quarter arcs", (_shape, markup, ry, south, north) => {
      const arc = { type: "arc", cx: 10, cy: 20, rx: 4, ry };
      expect(convertShape(markup)).toMatchObject([
        { type: "move", x: 14, y: 20 },
        { ...arc, x0: 14, y0: 20, x: 10, y: south },
        { ...arc, x0: 10, y0: south, x: 6, y: 20 },
        { ...arc, x0: 6, y0: 20, x: 10, y: north },
        { ...arc, x0: 10, y0: north, x: 14, y: 20 },
        { type: "close", x0: 14, y0: 20, x: 14, y: 20 },
      ]);
    });
  });

  describe("polylines and polygons", () => {
    it("drops a polygon's unpaired final coordinate and closes from the last complete point", () => {
      expect(convertShape('<polygon points="2,3 7,11 13,5 99"/>')).toEqual([
        { type: "move", x: 2, y: 3 },
        { type: "points", points: new Float64Array([2, 3, 7, 11, 13, 5]), closed: true },
        { type: "close", x0: 13, y0: 5, x: 2, y: 3 },
      ]);
    });

    it("returns null when a polyline has fewer than two complete points", () => {
      expect(convertShape('<polyline points="2,3 7"/>')).toBeNull();
    });
  });

  it("returns null for a non-shape element", () => {
    expect(convertShape('<g><rect width="12" height="10"/></g>')).toBeNull();
  });
});

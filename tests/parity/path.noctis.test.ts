import { describe, expect, it } from "vitest";

import { dToSegments } from "../../src/svg/path";
import { IDENTITY } from "../../src/svg/transform";

describe("dToSegments", () => {
  it.each(["", " \t\n"])("returns no segments for blank path data %j", (d) => {
    expect(dToSegments(d, IDENTITY)).toStrictEqual([]);
  });

  it("expands relative smooth quadratics without changing coordinates under identity", () => {
    expect(dToSegments("M 1.25 -2.5 q 2 4 4 0 t 4 0", IDENTITY)).toStrictEqual([
      { type: "move", x: 1.25, y: -2.5 },
      { type: "quad", x0: 1.25, y0: -2.5, cx: 3.25, cy: 1.5, x: 5.25, y: -2.5 },
      { type: "quad", x0: 5.25, y0: -2.5, cx: 7.25, cy: -6.5, x: 9.25, y: -2.5 },
    ]);
  });

  it.each([
    [0, 5],
    [7, 0],
    [0, 0],
  ])("emits a line for an arc with radii (%i, %i)", (rx, ry) => {
    expect(dToSegments(`M 2 3 A ${rx} ${ry} 0 0 1 11 13 l 3 -4`, IDENTITY)).toStrictEqual([
      { type: "move", x: 2, y: 3 },
      { type: "line", x0: 2, y0: 3, x: 11, y: 13 },
      { type: "line", x0: 11, y0: 13, x: 14, y: 9 },
    ]);
  });

  it("omits a coincident-endpoint arc but keeps the following quarter ellipse", () => {
    expect(dToSegments("M 8 3 A 5 2 0 0 1 8 3 A 5 2 0 0 1 3 5", IDENTITY)).toStrictEqual([
      { type: "move", x: 8, y: 3 },
      {
        type: "arc",
        x0: 8,
        y0: 3,
        cx: 3,
        cy: 3,
        rx: 5,
        ry: 2,
        phi: 0,
        theta1: 0,
        dtheta: Math.PI / 2,
        x: 3,
        y: 5,
      },
    ]);
  });

  it("closes each subpath at its own start for both z and Z", () => {
    expect(dToSegments("M 2 3 L 8 9 z l 4 -1 M 10 20 L 14 25 Z", IDENTITY)).toStrictEqual([
      { type: "move", x: 2, y: 3 },
      { type: "line", x0: 2, y0: 3, x: 8, y: 9 },
      { type: "close", x0: 8, y0: 9, x: 2, y: 3 },
      { type: "line", x0: 2, y0: 3, x: 6, y: 2 },
      { type: "move", x: 10, y: 20 },
      { type: "line", x0: 10, y0: 20, x: 14, y: 25 },
      { type: "close", x0: 14, y0: 25, x: 10, y: 20 },
    ]);
  });

  it("applies the affine matrix to both ends of a relative line", () => {
    expect(dToSegments("m 2 3 l 5 -1", [2, 1, -1, 3, 10, -4])).toStrictEqual([
      { type: "move", x: 11, y: 7 },
      { type: "line", x0: 11, y0: 7, x: 22, y: 9 },
    ]);
  });
});

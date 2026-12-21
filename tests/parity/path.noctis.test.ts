import { describe, expect, it } from "vitest";

import { arcPoint } from "../../src/svg/path";
import type { PathSegment } from "../../src/svg/path";

// A 45° rotation maps ellipse-local (u, v) to (u - v, u + v) / √2.
// The local endpoints (4√2, -2√2) and (-4√2, 2√2) therefore become
// (0, 4) and (-12, 0) after translating by the center (-6, 2).
const arc: Extract<PathSegment, { type: "arc" }> = {
  type: "arc",
  x0: 0,
  y0: 4,
  cx: -6,
  cy: 2,
  rx: 8,
  ry: 4,
  phi: Math.PI / 4,
  theta1: -Math.PI / 4,
  dtheta: Math.PI,
  x: -12,
  y: 0,
};

describe("arcPoint", () => {
  it("returns the exact start point at t = 0", () => {
    expect(arcPoint(arc, 0)).toEqual([0, 4]);
  });

  it("returns the exact end point at t = 1", () => {
    expect(arcPoint(arc, 1)).toEqual([-12, 0]);
  });

  it("rotates and translates the interior point at half the sweep", () => {
    // At θ = π/4 the local point (4√2, 2√2) rotates to (2, 6).
    const [x, y] = arcPoint(arc, 0.5);
    expect(x).toBeCloseTo(-4, 12);
    expect(y).toBeCloseTo(8, 12);
  });
});

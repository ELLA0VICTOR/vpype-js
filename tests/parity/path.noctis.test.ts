import { describe, expect, it } from "vitest";

import { arcEndpointToCenter } from "../../src/svg/path";

describe("arcEndpointToCenter", () => {
  it("omits an arc whose endpoints coincide", () => {
    expect(arcEndpointToCenter(3, 5, 4, 2, 0, false, true, 3, 5)).toBeNull();
  });

  it("scales both radii uniformly for a horizontal chord longer than the diameter", () => {
    // The chord is 8 units long, so doubling both radii makes it a diameter.
    const arc = arcEndpointToCenter(1, 3, 2, 3, 0, false, true, 9, 3);

    expect(arc).toMatchObject({ cx: 5, cy: 3, rx: 4, ry: 6, theta1: Math.PI, dtheta: Math.PI });
  });

  it("keeps a vertical diameter arc when only the x coordinates coincide", () => {
    const arc = arcEndpointToCenter(5, -1, 2, 4, 0, false, true, 5, 7);

    expect(arc).toMatchObject({ cx: 5, cy: 3, rx: 2, ry: 4, theta1: -Math.PI / 2, dtheta: Math.PI });
  });

  // The endpoints (3, 3) and (2, 4) lie on two unit circles. From (2, 3)
  // the angles go from 0 to π/2; from (3, 4) they go from -π/2 to ±π.
  it.each([
    { largeArc: false, sweep: true, center: [2, 3], start: 0, delta: Math.PI / 2 },
    { largeArc: false, sweep: false, center: [3, 4], start: -Math.PI / 2, delta: -Math.PI / 2 },
    { largeArc: true, sweep: true, center: [3, 4], start: -Math.PI / 2, delta: (3 * Math.PI) / 2 },
    { largeArc: true, sweep: false, center: [2, 3], start: 0, delta: (-3 * Math.PI) / 2 },
  ])("selects the center and signed angle for largeArc=$largeArc, sweep=$sweep", (testCase) => {
    const { largeArc, sweep, center: [cx, cy], start, delta } = testCase;
    const arc = arcEndpointToCenter(3, 3, 1, 1, 0, largeArc, sweep, 2, 4);

    expect(arc).toMatchObject({
      cx,
      cy,
      theta1: expect.closeTo(start, 12),
      dtheta: expect.closeTo(delta, 12),
    });
  });

  it("does not turn a tiny negative sweep into a full revolution when its angle rounds to zero", () => {
    const halfChord = 2 ** -30;
    const arc = arcEndpointToCenter(-halfChord, 0, 1, 1, 0, false, false, halfChord, 0);

    // On a unit circle the half-angle's sine is the half-chord. Allow for
    // acos rounding this tiny angle to zero, but not for a ±2π adjustment.
    expect(arc?.dtheta).toBeCloseTo(-2 * Math.asin(halfChord), 8);
  });
});

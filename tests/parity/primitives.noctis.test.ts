import { describe, expect, it } from "vitest";
import { rect } from "../../src/primitives";
import { linePoints, type Line } from "../../src/types";

function expectTangencies(path: Line, expected: [number, number][]) {
  const points = linePoints(path);
  // The coarse quantization gives four points per quarter arc, plus one
  // closing point. The first and last points of each arc lie on the edges.
  expect(points).toHaveLength(17);
  const tangencies = points.filter((_, i) => i < 16 && (i % 4 === 0 || i % 4 === 3));
  // Allow only floating-point roundoff from sine and cosine at cardinal angles.
  for (const [i, [expectedX, expectedY]] of expected.entries()) {
    expect(tangencies[i][0], `tangency ${i + 1} x`).toBeCloseTo(expectedX, 12);
    expect(tangencies[i][1], `tangency ${i + 1} y`).toBeCloseTo(expectedY, 12);
  }
}

const x = 32;
const y = 64;
const quantization = 32;

describe("rect corner radius normalization", () => {
  it("scales both top radii when their sum exceeds the width", () => {
    // 12 / (16 + 8) halves the top radii to TL=4 and TR=8.
    expectTangencies(rect(x, y, 12, 24, 8, 16, 2, 3, quantization), [
      [36, 64], [32, 68], // top left
      [32, 85], [35, 88], // bottom left
      [42, 88], [44, 86], // bottom right
      [44, 72], [36, 64], // top right
    ]);
  });

  it("scales the top radii when the bottom radii exceed the width (vpype parity)", () => {
    // 12 / (16 + 8) halves TL and TR to 2 and 3; BR=16 and BL=8 stay unchanged.
    expectTangencies(rect(x, y, 12, 32, 4, 6, 16, 8, quantization), [
      [34, 64], [32, 66],
      [32, 88], [40, 96],
      [28, 96], [44, 80],
      [44, 67], [41, 64],
    ]);
  });

  it("scales both left radii when their sum exceeds the height", () => {
    // 12 / (16 + 8) halves the left radii to TL=8 and BL=4.
    expectTangencies(rect(x, y, 32, 12, 16, 3, 2, 8, quantization), [
      [40, 64], [32, 72],
      [32, 72], [36, 76],
      [62, 76], [64, 74],
      [64, 67], [61, 64],
    ]);
  });

  it("scales both right radii when their sum exceeds the height", () => {
    // 12 / (16 + 8) halves the right radii to TR=8 and BR=4.
    expectTangencies(rect(x, y, 32, 12, 3, 16, 8, 2, quantization), [
      [35, 64], [32, 67],
      [32, 74], [34, 76],
      [60, 76], [64, 72],
      [64, 72], [56, 64],
    ]);
  });

  // A positive radius sum equal to its side length would scale by 1.
  // For a collapsed side, both radii are zero and must stay sharp, not be scaled by 0 / 0.
  it("keeps the top and bottom corners sharp when the width is zero", () => {
    expect(linePoints(rect(x, y, 0, 12, 0, 0, 0, 0, quantization))).toEqual([
      [32, 64],
      [32, 76],
      [32, 76],
      [32, 64],
      [32, 64],
    ]);
  });

  it("keeps the left and right corners sharp when the height is zero", () => {
    expect(linePoints(rect(x, y, 12, 0, 0, 0, 0, 0, quantization))).toEqual([
      [32, 64],
      [32, 64],
      [44, 64],
      [44, 64],
      [32, 64],
    ]);
  });
});

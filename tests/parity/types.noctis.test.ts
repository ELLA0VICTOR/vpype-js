/// <reference lib="es2024.arraybuffer" />

import { describe, expect, it } from "vitest";

import { pointCount } from "../../src/types";

describe("pointCount", () => {
  it("returns zero for an empty line", () => {
    expect(pointCount(new Float64Array(0))).toBe(0);
  });

  it("counts one point per interleaved coordinate pair", () => {
    const line = new Float64Array([0, 1, -2, 3.5, 4, -5]);
    expect(pointCount(line)).toBe(3);
  });

  it("counts pairs when the coordinate length reaches 2^31", () => {
    // At this length a signed 32-bit shift would make the count negative.
    // Reserve the 16 GiB backing store with a resizable buffer and leave it untouched.
    const byteLength = 2 ** 31 * Float64Array.BYTES_PER_ELEMENT;
    const line = new Float64Array(new ArrayBuffer(byteLength, { maxByteLength: byteLength }));
    expect(pointCount(line)).toBe(1_073_741_824);
  });
});

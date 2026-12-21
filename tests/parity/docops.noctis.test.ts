import { describe, expect, it } from "vitest";

import { normalizePageSize } from "../../src/ops/docops";
import type { PageSize } from "../../src/types";

describe("normalizePageSize", () => {
  it("swaps a portrait page when landscape is requested", () => {
    expect(normalizePageSize([100, 200], true)).toEqual([200, 100]);
  });

  it("keeps a landscape page in landscape", () => {
    expect(normalizePageSize([200, 100], true)).toEqual([200, 100]);
  });

  it("swaps a landscape page when portrait is requested", () => {
    expect(normalizePageSize([200, 100], false)).toEqual([100, 200]);
  });

  it("keeps a portrait page in portrait", () => {
    expect(normalizePageSize([100, 200], false)).toEqual([100, 200]);
  });

  it.each([true, false])("returns the original square tuple with landscape=%s", (landscape) => {
    const square: PageSize = [150, 150];
    const normalized = normalizePageSize(square, landscape);

    expect(normalized).toEqual([150, 150]);
    // Swapping equal sides would preserve the values but create a new tuple.
    expect(normalized).toBe(square);
  });
});

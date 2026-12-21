import { describe, expect, it } from "vitest";

import { convertPageSize } from "../../src/units";

describe("convertPageSize", () => {
  it("reports the exact error for an invalid page size descriptor", () => {
    expect(() => convertPageSize("2in by 3ft")).toThrow(/^page size '2in by 3ft' unknown$/);
  });

  it("converts each dimension using its own explicit unit", () => {
    expect(convertPageSize("2inx3ft")).toEqual([192, 3456]);
  });
});

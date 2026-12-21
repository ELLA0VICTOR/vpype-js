import { describe, expect, it } from "vitest";

import { Document } from "../../src/model/document";
import { resolveLayers } from "../../src/ops/docops";

describe("resolveLayers", () => {
  it("returns all existing layer IDs in numeric order for a null selection", () => {
    const doc = new Document();
    doc.add([[0, 0, 1, 1]], 10);
    doc.add([[2, 2, 3, 3]], 2);
    doc.add([[4, 4, 5, 5]], 7);

    expect(resolveLayers(doc, null)).toEqual([2, 7, 10]);
  });

  it("returns no layer IDs for a null selection on an empty document", () => {
    expect(resolveLayers(new Document(), null)).toEqual([]);
  });
});

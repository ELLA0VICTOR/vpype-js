import { describe, expect, it } from "vitest";

import { Document } from "../../src/model/document";
import { LineCollection } from "../../src/model/line-collection";
import { layout } from "../../src/ops/docops";
import type { PageSize } from "../../src/types";

function offsetDrawing(): Document {
  return new Document({ lineCollection: new LineCollection([[12, 18, 42, 58]]) });
}

describe("layout", () => {
  it("requires an existing page size with noBbox even when there is geometry", () => {
    const doc = offsetDrawing();

    expect(() => layout(doc, [100, 120], { noBbox: true })).toThrow(
      /^no page size defined and noBbox used$/
    );
  });

  it("centers the existing page rather than the drawing with noBbox", () => {
    const doc = offsetDrawing();
    doc.pageSize = [60, 100];

    layout(doc, [100, 120], { noBbox: true });

    // Centering the old page adds 20 px horizontally and 10 px vertically.
    expect(doc.pageSize).toEqual([100, 120]);
    expect(doc.bounds()).toEqual([32, 28, 62, 68]);
  });

  it("sets the requested page size on an empty document", () => {
    const doc = new Document({ pageSize: [60, 100] });

    expect(layout(doc, [100, 120], { landscape: true })).toBe(doc);
    expect(doc.pageSize).toEqual([120, 100]);
    expect(doc.bounds()).toBeNull();
  });

  it("preserves the existing page size for tight layout with no geometry", () => {
    const doc = new Document({ pageSize: [60, 100] });

    expect(layout(doc, [0, 0])).toBe(doc);
    expect(doc.pageSize).toEqual([60, 100]);
    expect(doc.bounds()).toBeNull();
  });

  it.each<{ size: PageSize; landscape: boolean }>([
    { size: [0, 120], landscape: false },
    { size: [100, 0], landscape: true },
  ])("keeps page size $size when only one dimension is zero", ({ size, landscape }) => {
    const doc = offsetDrawing();

    layout(doc, size, { landscape });

    expect(doc.pageSize).toEqual(size);
  });

  it("centers offset geometry by default without scaling", () => {
    const doc = offsetDrawing();

    layout(doc, [100, 120]);

    // A 30 by 40 px drawing leaves equal gaps of 35 px horizontally and 40 px vertically.
    expect(doc.bounds()).toEqual([35, 40, 65, 80]);
  });

  it("aligns offset geometry to the left and top edges without scaling", () => {
    const doc = offsetDrawing();

    layout(doc, [100, 120], { align: "left", valign: "top" });

    expect(doc.bounds()).toEqual([0, 0, 30, 40]);
  });

  it("aligns offset geometry to the right and bottom edges without scaling", () => {
    const doc = offsetDrawing();

    layout(doc, [100, 120], { align: "right", valign: "bottom" });

    // The drawing stays 30 by 40 px and ends at the page edges.
    expect(doc.bounds()).toEqual([70, 80, 100, 120]);
  });

  it("fits and aligns geometry to the right and bottom margins", () => {
    const doc = offsetDrawing();

    layout(doc, [100, 120], { margin: 10, align: "right", valign: "bottom" });

    // The 80 by 100 px usable area limits the scale by height, giving a 75 by 100 px drawing.
    expect(doc.bounds()).toEqual([15, 10, 90, 110]);
  });
});

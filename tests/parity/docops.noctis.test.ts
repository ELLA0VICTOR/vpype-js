import { describe, expect, it } from "vitest";

import { Document } from "../../src/model/document";
import { pagerotate } from "../../src/ops/docops";
import type { PageSize } from "../../src/types";

const originalLine = [10, 20, 30, 40, 50, 15];

function documentWithLine(pageSize?: PageSize): Document {
  const doc = new Document({ pageSize });
  doc.add([originalLine], 1);
  return doc;
}

function expectRotatedLine(doc: Document, expected: number[]): void {
  const line = doc.layer(1).at(0);
  expect(line.length).toBe(expected.length);
  for (const [index, coordinate] of expected.entries()) {
    expect(line[index]).toBeCloseTo(coordinate, 10);
  }
}

describe("pagerotate", () => {
  it("leaves the document unchanged when no page size is defined", () => {
    const doc = documentWithLine();

    expect(pagerotate(doc)).toBe(doc);
    expect(doc.pageSize).toBeNull();
    expect(Array.from(doc.layer(1).at(0))).toEqual(originalLine);
  });

  it.each<{ orientation: "portrait" | "landscape"; pageSize: PageSize }>([
    { orientation: "portrait", pageSize: [100, 200] },
    { orientation: "landscape", pageSize: [200, 100] },
  ])("leaves the document unchanged when the page is already $orientation", ({
    orientation,
    pageSize,
  }) => {
    const doc = documentWithLine(pageSize);

    expect(pagerotate(doc, { orientation })).toBe(doc);
    expect(doc.pageSize).toEqual(pageSize);
    expect(Array.from(doc.layer(1).at(0))).toEqual(originalLine);
  });

  it("rotates a portrait page clockwise to landscape and keeps the drawing on the page", () => {
    const doc = documentWithLine([100, 200]);

    expect(pagerotate(doc, { clockwise: true, orientation: "landscape" })).toBe(doc);
    expect(doc.pageSize).toEqual([200, 100]);
    // A clockwise quarter-turn maps (x, y) to (page height - y, x).
    expectRotatedLine(doc, [180, 10, 160, 30, 185, 50]);
  });

  it("rotates a landscape page counter-clockwise to portrait by default", () => {
    const doc = documentWithLine([200, 100]);

    expect(pagerotate(doc, { orientation: "portrait" })).toBe(doc);
    expect(doc.pageSize).toEqual([100, 200]);
    // A counter-clockwise quarter-turn maps (x, y) to (y, page width - x).
    expectRotatedLine(doc, [20, 190, 40, 170, 15, 150]);
  });

  it.each(["portrait", "landscape"] as const)(
    "rotates the drawing on a square page when %s is requested",
    (orientation) => {
      const doc = documentWithLine([100, 100]);

      expect(pagerotate(doc, { orientation })).toBe(doc);
      expect(doc.pageSize).toEqual([100, 100]);
      expectRotatedLine(doc, [20, 90, 40, 70, 15, 50]);
    }
  );
});

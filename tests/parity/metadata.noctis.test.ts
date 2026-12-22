import { describe, expect, it, vi } from "vitest";

import {
  coerceSystemField,
  METADATA_FIELD_PEN_WIDTH,
  METADATA_FIELD_SOURCE,
  METADATA_FIELD_SOURCE_LIST,
} from "../../src/metadata";

describe("coerceSystemField", () => {
  it("converts a string pen width to a number", () => {
    expect(coerceSystemField(METADATA_FIELD_PEN_WIDTH, "2.5")).toBe(2.5);
  });

  it("passes through a numeric pen width without converting it", () => {
    // Number(2.5) also returns 2.5, so observe whether conversion was attempted.
    const numberConversion = vi.spyOn(globalThis, "Number");
    let result: unknown;
    let conversionCalls: number;
    try {
      result = coerceSystemField(METADATA_FIELD_PEN_WIDTH, 2.5);
      conversionCalls = numberConversion.mock.calls.length;
    } finally {
      numberConversion.mockRestore();
    }

    expect(result).toBe(2.5);
    expect(conversionCalls).toBe(0);
  });

  it("converts a source file URL to a string", () => {
    const source = new URL("file:///plots/drawing.svg");

    expect(coerceSystemField(METADATA_FIELD_SOURCE, source)).toBe("file:///plots/drawing.svg");
  });

  it("converts an iterable of source paths into a set of unique paths", () => {
    const sources = ["first.svg", "second.svg", "first.svg"];

    expect(coerceSystemField(METADATA_FIELD_SOURCE_LIST, sources)).toStrictEqual(
      new Set(["first.svg", "second.svg"]),
    );
  });

  it("preserves an existing source set", () => {
    const sources = new Set(["drawing.svg"]);

    expect(coerceSystemField(METADATA_FIELD_SOURCE_LIST, sources)).toBe(sources);
  });
});

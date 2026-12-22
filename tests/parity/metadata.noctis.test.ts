import { describe, expect, it } from "vitest";
import { isSystemField } from "../../src/metadata";

describe("isSystemField", () => {
  it.each([
    "vp_name",
    "vp_color",
    "vp_pen_width",
    "vp_page_size",
    "vp_source",
    "vp_sources",
  ])('recognizes "%s" as a system field', (field) => {
    expect(isSystemField(field)).toBe(true);
  });

  it.each([
    "stroke",
    "vp_custom",
    "vp_svg_ns",
    "VP_NAME",
    "vp_name ",
  ])('does not recognize "%s" as a system field', (field) => {
    expect(isSystemField(field)).toBe(false);
  });
});

import { describe, expect, it } from "vitest";

import { parseSvgXml } from "../../src/svg/xml";

describe("parseSvgXml", () => {
  it("finds a prefixed SVG root after a processing instruction", () => {
    const xml = '<?plotter units="mm"?><s:svg xmlns:s="http://www.w3.org/2000/svg"/>';

    expect(parseSvgXml(xml)).toStrictEqual({
      name: "s:svg",
      localName: "svg",
      attributes: { "xmlns:s": "http://www.w3.org/2000/svg" },
      children: [],
      text: "",
    });
  });

  it("reports the qualified name of a non-SVG root even when it contains an SVG", () => {
    const xml = '<doc:wrapper xmlns:doc="urn:example"><svg xmlns="http://www.w3.org/2000/svg"/></doc:wrapper>';

    expect(() => parseSvgXml(xml)).toThrow(
      new Error("expected <svg> root element, found <doc:wrapper>")
    );
  });

  it("propagates the XML parser's error for an empty document", () => {
    // The XML parser rejects rootless input before the SVG wrapper can inspect the tree.
    expect(() => parseSvgXml("")).toThrow(
      new Error("Root element is missing or invalid (line 1, column 1)\n  \n  ^\n")
    );
  });

  it("rejects an XML prolog without a root element", () => {
    const xml = '<?xml version="1.0"?>\n<!-- no root -->\n<?plotter units="mm"?>\n';

    expect(() => parseSvgXml(xml)).toThrow(
      new Error("Root element is missing or invalid (line 4, column 1)\n  \n  ^\n")
    );
  });
});

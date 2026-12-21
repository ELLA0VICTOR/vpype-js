import { describe, expect, it } from "vitest";

import { computeValues } from "../../src/svg/style";
import { parseSvgXml } from "../../src/svg/xml";

describe("computeValues", () => {
  it("inherits presentation values but not element-specific keys", () => {
    const svg = parseSvgXml('<svg><g fill="gold"/></svg>');
    const parent = {
      id: "parent",
      transform: "scale(2)",
      style: "stroke: navy",
      d: "M0 0 L10 10",
      points: "0,0 10,10",
      viewBox: "0 0 10 10",
      fill: "red",
      stroke: "navy",
      tag: "svg",
    };

    expect(computeValues(parent, svg.children[0])).toStrictEqual({
      fill: "gold",
      stroke: "navy",
      tag: "g",
    });
  });

  it("stores namespace declarations as prefix mappings and expands only colon-qualified attributes", () => {
    const svg = parseSvgXml(`
      <svg x:label="start" x1="10"
           xmlns="http://www.w3.org/2000/svg" xmlns:x="urn:example:plot"/>
    `);

    expect(computeValues({}, svg)).toStrictEqual({
      "": "http://www.w3.org/2000/svg",
      x: "urn:example:plot",
      "{urn:example:plot}label": "start",
      x1: "10",
      tag: "svg",
    });
  });

  it("keeps a qualified attribute verbatim when its prefix has no mapping", () => {
    const svg = parseSvgXml('<svg plot:label="start"/>');

    expect(computeValues({}, svg)).toStrictEqual({
      "plot:label": "start",
      tag: "svg",
    });
  });

  it("resolves a leading colon through the empty-prefix mapping", () => {
    // The XML parser preserves this name even though it is not a namespace-well-formed QName.
    const svg = parseSvgXml('<svg xmlns="http://www.w3.org/2000/svg" :label="start"/>');

    expect(computeValues({}, svg)).toStrictEqual({
      "": "http://www.w3.org/2000/svg",
      "{http://www.w3.org/2000/svg}label": "start",
      tag: "svg",
    });
  });
});
